package com.iems5731.lululemon.api.dto;

import java.util.List;

public record FilterGroupDto(String label, String key, List<FilterOptionDto> options) {

    public record FilterOptionDto(
            String label,
            String value,
            long count,
            String swatch,
            String imageUrl
    ) {
    }
}
