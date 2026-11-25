package com.iems5731.lululemon.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class EmailVerificationDtos {

    private EmailVerificationDtos() {
    }

    public record CodeRequest(
            @NotBlank @Email @Size(max = 180) String email
    ) {
    }

    public record VerifyRequest(
            @NotBlank @Email @Size(max = 180) String email,
            @NotBlank @Pattern(regexp = "\\d{6}", message = "must contain 6 digits") String code
    ) {
    }

    public record CodeResponse(
            String email,
            String deliveryMode,
            long expiresInSeconds,
            String developmentCode
    ) {
    }

    public record VerifyResponse(String verificationToken, Instant expiresAt) {
    }
}
