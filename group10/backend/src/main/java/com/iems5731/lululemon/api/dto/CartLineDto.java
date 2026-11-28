package com.iems5731.lululemon.api.dto;

import java.math.BigDecimal;

public record CartLineDto(
        Long id,
        String productId,
        String variantId,
        String productName,
        String imageUrl,
        String colorName,
        String size,
        int quantity,
        int stockQuantity,
        BigDecimal unitPrice,
        BigDecimal compareAtPrice,
        int discountPercent,
        BigDecimal lineTotal
) {
}
