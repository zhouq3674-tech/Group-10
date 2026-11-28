package com.iems5731.lululemon.api.dto;

import java.math.BigDecimal;
import java.util.List;

public record ProductDetailDto(
        String id,
        String name,
        String urlName,
        BigDecimal price,
        BigDecimal compareAtPrice,
        int discountPercent,
        String currency,
        String badges,
        String gender,
        String category,
        String description,
        List<String> imageUrls,
        List<String> sizes,
        List<ProductVariantDto> variants,
        List<ProductCardDto> related
) {
}
