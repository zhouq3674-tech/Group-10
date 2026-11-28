package com.iems5731.lululemon.api.dto;

import java.math.BigDecimal;
import java.util.List;

public record ProductCardDto(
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
        String imageUrl,
        String alternateImageUrl,
        List<ColorDto> colors
) {
    public record ColorDto(String name, String value, String hex, String imageUrl, String alternateImageUrl) {
    }
}
