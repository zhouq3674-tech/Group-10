package com.iems5731.lululemon.api.dto;

import java.math.BigDecimal;
import java.util.List;

public record CartDto(
        String cartId,
        List<CartLineDto> lines,
        int itemCount,
        BigDecimal subtotal,
        BigDecimal shipping,
        BigDecimal total,
        BigDecimal freeShippingRemaining
) {
}
