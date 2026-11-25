package com.iems5731.lululemon.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;

@Entity
@Table(name = "product_variant")
public class ProductVariant {

    @Id
    @Column(length = 64)
    private String optionCode;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "base_product", nullable = false)
    @JsonIgnore
    private Product product;

    @Column(length = 80)
    private String styleCode;

    @Column(length = 100)
    private String colorName;

    @Column(length = 100)
    private String colorValue;

    @Column(length = 1000)
    private String imageUrl;

    @Column(length = 1000)
    private String alternateImageUrl;

    @Column(length = 30)
    private String size;

    @Column(length = 30)
    private String stockStatus;

    @Column(nullable = false)
    private boolean sellable;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    public static final int IN_STOCK_QUANTITY = 50;
    public static final int LOW_STOCK_QUANTITY = 5;

    /**
     * Units available. Nullable at the column level so ddl-auto=update can add it to an existing
     * database; CatalogSeeder fills any null values from stockStatus at startup.
     */
    @Column(name = "stock_quantity")
    private Integer stockQuantity;

    public static int defaultStockFor(String stockStatus) {
        if ("inStock".equals(stockStatus)) {
            return IN_STOCK_QUANTITY;
        }
        if ("lowStock".equals(stockStatus)) {
            return LOW_STOCK_QUANTITY;
        }
        return 0;
    }

    public int getStockQuantity() {
        return stockQuantity == null ? 0 : stockQuantity;
    }

    public void setStockQuantity(int stockQuantity) {
        this.stockQuantity = stockQuantity;
    }

    public String getOptionCode() {
        return optionCode;
    }

    public void setOptionCode(String optionCode) {
        this.optionCode = optionCode;
    }

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public String getStyleCode() {
        return styleCode;
    }

    public void setStyleCode(String styleCode) {
        this.styleCode = styleCode;
    }

    public String getColorName() {
        return colorName;
    }

    public void setColorName(String colorName) {
        this.colorName = colorName;
    }

    public String getColorValue() {
        return colorValue;
    }

    public void setColorValue(String colorValue) {
        this.colorValue = colorValue;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public String getAlternateImageUrl() {
        return alternateImageUrl;
    }

    public void setAlternateImageUrl(String alternateImageUrl) {
        this.alternateImageUrl = alternateImageUrl;
    }

    public String getSize() {
        return size;
    }

    public void setSize(String size) {
        this.size = size;
    }

    public String getStockStatus() {
        return stockStatus;
    }

    public void setStockStatus(String stockStatus) {
        this.stockStatus = stockStatus;
    }

    public boolean isSellable() {
        return sellable;
    }

    public void setSellable(boolean sellable) {
        this.sellable = sellable;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }
}
