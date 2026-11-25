package com.iems5731.lululemon.service;

import com.iems5731.lululemon.api.dto.AuthDtos.AuthResponse;
import com.iems5731.lululemon.api.dto.AuthDtos.LoginRequest;
import com.iems5731.lululemon.api.dto.AuthDtos.MemberDto;
import com.iems5731.lululemon.api.dto.AuthDtos.RegisterRequest;
import com.iems5731.lululemon.model.Member;
import com.iems5731.lululemon.model.MemberRole;
import com.iems5731.lululemon.repository.MemberRepository;
import com.iems5731.lululemon.security.JwtService;
import com.iems5731.lululemon.security.MemberPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.NoSuchElementException;

@Service
public class MemberService {

    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final EmailVerificationService emailVerificationService;
    private final boolean requireEmailVerification;

    public MemberService(MemberRepository memberRepository, PasswordEncoder passwordEncoder,
                         AuthenticationManager authenticationManager, JwtService jwtService,
                         EmailVerificationService emailVerificationService,
                         @Value("${app.auth.require-email-verification:true}")
                         boolean requireEmailVerification) {
        this.memberRepository = memberRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.emailVerificationService = emailVerificationService;
        this.requireEmailVerification = requireEmailVerification;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (memberRepository.existsByEmail(email)) {
            throw new EmailAlreadyRegisteredException();
        }
        if (requireEmailVerification) {
            emailVerificationService.consumeVerifiedToken(email, request.verificationToken());
        }
        Member member = new Member();
        member.setEmail(email);
        member.setPasswordHash(passwordEncoder.encode(request.password()));
        member.setFirstName(request.firstName().trim());
        member.setLastName(request.lastName().trim());
        member.setRole(MemberRole.CUSTOMER);
        memberRepository.save(member);
        return tokenFor(member);
    }

    /** Throws BadCredentialsException (mapped to 401) on unknown email or wrong password. */
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, request.password()));
        Member member = memberRepository.findByEmail(email).orElseThrow();
        return tokenFor(member);
    }

    @Transactional(readOnly = true)
    public MemberDto profile(Long memberId) {
        return memberRepository.findById(memberId).map(MemberService::toDto)
                .orElseThrow(() -> new NoSuchElementException("Member not found."));
    }

    private AuthResponse tokenFor(Member member) {
        String token = jwtService.issue(MemberPrincipal.from(member));
        return new AuthResponse(token, "Bearer", jwtService.expiresInSeconds(), toDto(member));
    }

    static MemberDto toDto(Member member) {
        return new MemberDto(member.getId(), member.getEmail(), member.getFirstName(),
                member.getLastName(), member.getRole().name(), member.getCreatedAt());
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public static class EmailAlreadyRegisteredException extends RuntimeException {
        public EmailAlreadyRegisteredException() {
            super("An account with this email already exists.");
        }
    }
}
