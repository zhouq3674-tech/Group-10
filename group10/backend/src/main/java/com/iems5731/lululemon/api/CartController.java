package com.iems5731.lululemon.api;

import com.iems5731.lululemon.api.dto.CartDto;
import com.iems5731.lululemon.service.CartService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cart/{cartId}")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public CartDto cart(@PathVariable String cartId) {
        return cartService.getCart(cartId);
    }

    @PostMapping("/items")
    public CartDto add(@PathVariable String cartId, @Valid @RequestBody AddItemRequest request) {
        return cartService.add(cartId, request.productId(), request.variantId(), request.quantity());
    }

    @PatchMapping("/items/{itemId}")
    public CartDto update(@PathVariable String cartId, @PathVariable Long itemId,
                          @Valid @RequestBody UpdateItemRequest request) {
        return cartService.updateQuantity(cartId, itemId, request.quantity());
    }

    @DeleteMapping("/items/{itemId}")
    public CartDto remove(@PathVariable String cartId, @PathVariable Long itemId) {
        return cartService.remove(cartId, itemId);
    }

    public record AddItemRequest(
            @NotBlank String productId,
            @NotBlank String variantId,
            @Min(1) int quantity
    ) {
    }

    public record UpdateItemRequest(@NotNull @Min(0) Integer quantity) {
    }
}
