package com.iems5731.lululemon.api.dto;

import java.util.List;

public record CatalogPageDto(
        List<ProductCardDto> products,
        int page,
        int size,
        long total,
        int totalPages
) {
}
