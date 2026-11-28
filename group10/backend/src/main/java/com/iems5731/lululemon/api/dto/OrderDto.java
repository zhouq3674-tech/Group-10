package com.iems5731.lululemon.api.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderDto(
        String orderNumber,
        String customerName,
        String email,
        String address,
        String city,
        String phone,
        BigDecimal subtotal,
        BigDecimal shipping,
        BigDecimal total,
        String status,
        Instant createdAt,
        List<OrderLineDto> lines
) {
    public record OrderLineDto(
            String productName,
            String optionCode,
            String colorName,
            String size,
            int quantity,
            BigDecimal unitPrice,
            String imageUrl
    ) {
    }
}
