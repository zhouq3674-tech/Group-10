package com.iems5731.lululemon;

import com.iems5731.lululemon.model.Product;
import com.iems5731.lululemon.service.PricingService;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

class PricingServiceTest {

    @Test
    void saleEnabledAppliesConfiguredDiscount() {
        Product product = new Product();
        product.setPrice(new BigDecimal("480.00"));
        product.setBadges("New, Sale");

        PricingService pricing = new PricingService(true, "Feel-Good Friday", 50);

        assertThat(pricing.effectivePrice(product)).isEqualByComparingTo("240.00");
        assertThat(pricing.compareAtPrice(product)).isEqualByComparingTo("480.00");
        assertThat(pricing.discountPercent(product)).isEqualTo(50);
    }

    @Test
    void regularModeKeepsOriginalPrice() {
        Product product = new Product();
        product.setPrice(new BigDecimal("480.00"));
        product.setBadges("New, Sale");

        PricingService pricing = new PricingService(false, "Regular", 50);

        assertThat(pricing.effectivePrice(product)).isEqualByComparingTo("480.00");
        assertThat(pricing.compareAtPrice(product)).isNull();
        assertThat(pricing.discountPercent(product)).isZero();
    }
}
