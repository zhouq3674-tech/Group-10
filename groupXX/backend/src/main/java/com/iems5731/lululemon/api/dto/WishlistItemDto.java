package com.iems5731.lululemon.api.dto;

import java.time.Instant;

/** product is the same ProductCardDto used by catalog listings, so the frontend can reuse its card renderer. */
public record WishlistItemDto(String productId, Instant addedAt, ProductCardDto product) {
}
