package com.iems5731.lululemon.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class AddressDtos {

    private AddressDtos() {
    }

    /** Used for both create and update. defaultAddress may be null, meaning "leave unchanged / not default". */
    public record AddressRequest(
            @NotBlank @Size(max = 120) String recipientName,
            @NotBlank @Size(max = 300) String address,
            @NotBlank @Size(max = 80) String city,
            @NotBlank @Size(max = 30) @Pattern(regexp = "[0-9+()\\-\\s]{6,30}", message = "must be a valid phone number")
            String phone,
            Boolean defaultAddress
    ) {
    }

    public record AddressDto(Long id, String recipientName, String address, String city, String phone,
                             boolean defaultAddress, Instant createdAt) {
    }
}
