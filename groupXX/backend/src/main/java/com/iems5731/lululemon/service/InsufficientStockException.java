package com.iems5731.lululemon.service;

/** Thrown when cart quantity exceeds available stock or checkout loses a stock race. */
public class InsufficientStockException extends RuntimeException {

    private final String variantId;
    private final int requested;
    private final int available;

    public InsufficientStockException(String variantId, String productName, int requested, int available) {
        super("Only " + available + " left of " + productName + " (" + variantId + "); you requested "
                + requested + ".");
        this.variantId = variantId;
        this.requested = requested;
        this.available = available;
    }

    public String getVariantId() {
        return variantId;
    }

    public int getRequested() {
        return requested;
    }

    public int getAvailable() {
        return available;
    }
}
