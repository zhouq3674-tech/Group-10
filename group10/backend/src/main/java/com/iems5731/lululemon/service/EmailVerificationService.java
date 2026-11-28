package com.iems5731.lululemon.service;

import com.iems5731.lululemon.api.dto.EmailVerificationDtos.CodeResponse;
import com.iems5731.lululemon.api.dto.EmailVerificationDtos.VerifyResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Short-lived, single-use email challenges for the payment demonstration.
 * The local/demo mode exposes the code in the browser; real SMTP delivery is optional and must use a
 * clearly identified course-demo sender rather than impersonating the target brand.
 */
@Service
public class EmailVerificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailVerificationService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final boolean mailEnabled;
    private final boolean developmentCodeExposed;
    private final String sender;
    private final Duration codeExpiration;
    private final SecureRandom random = new SecureRandom();
    private final Map<String, Challenge> challenges = new ConcurrentHashMap<>();
    private final Map<String, VerifiedToken> verifiedTokens = new ConcurrentHashMap<>();

    public EmailVerificationService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${app.mail.enabled:false}") boolean mailEnabled,
            @Value("${app.mail.demo-code-exposed:true}") boolean developmentCodeExposed,
            @Value("${app.mail.from:IEMSGroup10@gmail.com}") String sender,
            @Value("${app.mail.code-expiration-minutes:10}") long expirationMinutes
    ) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailEnabled = mailEnabled;
        this.developmentCodeExposed = developmentCodeExposed;
        this.sender = sender;
        this.codeExpiration = Duration.ofMinutes(expirationMinutes);
    }

    public CodeResponse requestCode(String rawEmail) {
        String email = normalizeEmail(rawEmail);
        String code = String.format("%06d", random.nextInt(1_000_000));
        challenges.put(email, new Challenge(hash(code), Instant.now().plus(codeExpiration), 0));

        if (mailEnabled) {
            JavaMailSender senderBean = mailSenderProvider.getIfAvailable();
            if (senderBean == null) {
                throw new IllegalStateException("Email delivery is enabled but SMTP is not configured.");
            }
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(sender);
            message.setTo(email);
            message.setSubject("IEMS Group 10 course demo verification code");
            message.setText("""
                    This message is part of an IEMS5731 anti-phishing classroom demonstration.
                    It is not a lululemon message and no payment will be collected.

                    Your demo verification code is: %s

                    The code expires in %d minutes.
                    """.formatted(code, codeExpiration.toMinutes()));
            senderBean.send(message);
            return new CodeResponse(email, "email", codeExpiration.toSeconds(), null);
        }

        log.info("IEMS5731 demo verification code for {}: {}", email, code);
        return new CodeResponse(email, "demo", codeExpiration.toSeconds(),
                developmentCodeExposed ? code : null);
    }

    public VerifyResponse verify(String rawEmail, String code) {
        String email = normalizeEmail(rawEmail);
        Challenge challenge = challenges.get(email);
        if (challenge == null) {
            throw new IllegalArgumentException("Request a verification code first.");
        }
        if (Instant.now().isAfter(challenge.expiresAt())) {
            challenges.remove(email);
            throw new IllegalArgumentException("The verification code has expired.");
        }
        if (challenge.attempts() >= 5) {
            challenges.remove(email);
            throw new IllegalArgumentException("Too many incorrect attempts. Request a new code.");
        }
        if (!MessageDigest.isEqual(challenge.codeHash().getBytes(StandardCharsets.UTF_8),
                hash(code).getBytes(StandardCharsets.UTF_8))) {
            challenges.put(email, new Challenge(challenge.codeHash(), challenge.expiresAt(),
                    challenge.attempts() + 1));
            throw new IllegalArgumentException("The verification code is incorrect.");
        }
        challenges.remove(email);
        String token = UUID.randomUUID().toString();
        Instant expiresAt = Instant.now().plus(Duration.ofMinutes(15));
        verifiedTokens.put(token, new VerifiedToken(email, expiresAt));
        return new VerifyResponse(token, expiresAt);
    }

    public void consumeVerifiedToken(String rawEmail, String token) {
        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException("Email verification is required before registration.");
        }
        VerifiedToken verified = verifiedTokens.get(token);
        if (verified == null || Instant.now().isAfter(verified.expiresAt())
                || !verified.email().equals(normalizeEmail(rawEmail))) {
            verifiedTokens.remove(token);
            throw new IllegalArgumentException("Email verification is missing or expired.");
        }
        verifiedTokens.remove(token);
    }

    public static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String hash(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));
            return java.util.HexFormat.of().formatHex(digest);
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to hash verification code.", exception);
        }
    }

    private record Challenge(String codeHash, Instant expiresAt, int attempts) {
    }

    private record VerifiedToken(String email, Instant expiresAt) {
    }
}
