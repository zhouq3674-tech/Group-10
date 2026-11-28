package com.iems5731.lululemon.api;

import com.iems5731.lululemon.api.dto.AuthDtos.AuthResponse;
import com.iems5731.lululemon.api.dto.AuthDtos.LoginRequest;
import com.iems5731.lululemon.api.dto.AuthDtos.MemberDto;
import com.iems5731.lululemon.api.dto.AuthDtos.RegisterRequest;
import com.iems5731.lululemon.api.dto.EmailVerificationDtos.CodeRequest;
import com.iems5731.lululemon.api.dto.EmailVerificationDtos.CodeResponse;
import com.iems5731.lululemon.api.dto.EmailVerificationDtos.VerifyRequest;
import com.iems5731.lululemon.api.dto.EmailVerificationDtos.VerifyResponse;
import com.iems5731.lululemon.security.MemberPrincipal;
import com.iems5731.lululemon.service.EmailVerificationService;
import com.iems5731.lululemon.service.MemberService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AuthController {

    private final MemberService memberService;
    private final EmailVerificationService emailVerificationService;

    public AuthController(MemberService memberService,
                          EmailVerificationService emailVerificationService) {
        this.memberService = memberService;
        this.emailVerificationService = emailVerificationService;
    }

    @PostMapping("/api/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return memberService.register(request);
    }

    @PostMapping("/api/auth/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return memberService.login(request);
    }

    @PostMapping("/api/auth/email-code/request")
    public CodeResponse requestEmailCode(@Valid @RequestBody CodeRequest request) {
        return emailVerificationService.requestCode(request.email());
    }

    @PostMapping("/api/auth/email-code/verify")
    public VerifyResponse verifyEmailCode(@Valid @RequestBody VerifyRequest request) {
        return emailVerificationService.verify(request.email(), request.code());
    }

    @GetMapping("/api/account/me")
    public MemberDto me(@AuthenticationPrincipal MemberPrincipal principal) {
        return memberService.profile(principal.id());
    }
}
