package com.iems5731.lululemon.api.dto;

import java.math.BigDecimal;

public record ProductVariantDto(
        String id,
        String colorName,
        String colorValue,
        String colorHex,
        String size,
        String stockStatus,
        boolean sellable,
        BigDecimal price,
        BigDecimal compareAtPrice,
        int discountPercent,
        int stockQuantity,
        String imageUrl,
        String alternateImageUrl
) {
}
