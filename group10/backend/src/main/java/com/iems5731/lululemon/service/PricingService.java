package com.iems5731.lululemon.service;

import com.iems5731.lululemon.model.Product;
import com.iems5731.lululemon.model.ProductVariant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Locale;

/**
 * Applies one deterministic promotion mode. Products carrying the downloaded ON_SALE badge receive
 * the configured percentage discount; all other products keep their regular price.
 */
@Service
public class PricingService {

    private final int discountPercent;
    private final boolean enabled;
    private final String campaignName;

    public PricingService(
            @Value("${app.promotion.enabled:true}") boolean enabled,
            @Value("${app.promotion.name:Feel-Good Friday}") String campaignName,
            @Value("${app.promotion.discount-percent:50}") int discountPercent
    ) {
        if (discountPercent < 0 || discountPercent >= 100) {
            throw new IllegalArgumentException("app.promotion.discount-percent must be between 0 and 99.");
        }
        this.enabled = enabled;
        this.campaignName = campaignName;
        this.discountPercent = discountPercent;
    }

    public int discountPercent(Product product) {
        return enabled && isOnSale(product) ? discountPercent : 0;
    }

    public BigDecimal effectivePrice(Product product) {
        return discount(product.getPrice(), discountPercent(product));
    }

    public BigDecimal compareAtPrice(Product product) {
        return discountPercent(product) > 0 ? product.getPrice() : null;
    }

    public BigDecimal effectivePrice(ProductVariant variant) {
        return discount(variant.getPrice(), discountPercent(variant.getProduct()));
    }

    public BigDecimal compareAtPrice(ProductVariant variant) {
        return discountPercent(variant.getProduct()) > 0 ? variant.getPrice() : null;
    }

    private boolean isOnSale(Product product) {
        return product.getBadges() != null
                && product.getBadges().toLowerCase(Locale.ROOT).contains("sale");
    }

    public boolean isEnabled() {
        return enabled;
    }

    public String getCampaignName() {
        return campaignName;
    }

    public int getConfiguredDiscountPercent() {
        return discountPercent;
    }

    private BigDecimal discount(BigDecimal regularPrice, int percent) {
        if (regularPrice == null || percent == 0) {
            return regularPrice;
        }
        BigDecimal multiplier = BigDecimal.valueOf(100L - percent)
                .divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
        return regularPrice.multiply(multiplier).setScale(2, RoundingMode.HALF_UP);
    }
}
