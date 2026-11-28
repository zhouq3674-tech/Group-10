package com.iems5731.lululemon.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegisterRequest(
            @NotBlank @Email @Size(max = 180) String email,
            // BCrypt only uses the first 72 bytes of a password.
            @NotBlank @Size(min = 8, max = 72) String password,
            @NotBlank @Size(max = 80) String firstName,
            @NotBlank @Size(max = 80) String lastName,
            @Size(max = 100) String verificationToken
    ) {
    }

    public record LoginRequest(
            @NotBlank @Email @Size(max = 180) String email,
            @NotBlank @Size(max = 72) String password
    ) {
    }

    public record MemberDto(Long id, String email, String firstName, String lastName,
                            String role, Instant createdAt) {
    }

    public record AuthResponse(String accessToken, String tokenType, long expiresIn, MemberDto member) {
    }
}
