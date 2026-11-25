package com.iems5731.lululemon.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class ReviewDtos {

    private ReviewDtos() {
    }

    public record CreateReviewRequest(
            @NotNull @Min(1) @Max(5) Integer rating,
            @NotBlank @Size(max = 120) String title,
            @NotBlank @Size(max = 2000) String body
    ) {
    }

    /** reviewerName is "First L." so a member's full name and email are never exposed publicly. */
    public record ReviewDto(Long id, String productId, int rating, String title, String body,
                            String reviewerName, boolean verifiedPurchase, Instant createdAt) {
    }

    /** averageRating is null when there are no reviews (omitted by non_null JSON inclusion). */
    public record ProductReviewsDto(String productId, BigDecimal averageRating, int reviewCount,
                                    List<ReviewDto> reviews) {
    }
}
