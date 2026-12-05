package com.iems5731.lululemon.api;

import com.iems5731.lululemon.api.dto.OrderDto;
import com.iems5731.lululemon.security.MemberPrincipal;
import com.iems5731.lululemon.service.CartService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class OrderController {

    private final CartService cartService;

    public OrderController(CartService cartService) {
        this.cartService = cartService;
    }

    @PostMapping("/cart/{cartId}/checkout")
    public OrderDto checkout(@PathVariable String cartId,
                             @Valid @RequestBody CheckoutRequest request,
                             @AuthenticationPrincipal MemberPrincipal principal) {
        return cartService.checkout(
                cartId,
                request.customerName(),
                request.email(),
                request.address(),
                request.city(),
                request.phone(),
                principal == null ? null : principal.id()
        );
    }

    @GetMapping("/account/orders")
    public List<OrderDto> myOrders(@AuthenticationPrincipal MemberPrincipal principal) {
        return cartService.ordersForMember(principal.id());
    }

    @GetMapping("/orders/{orderNumber}")
    public OrderDto order(@PathVariable String orderNumber,
                          @RequestParam(required = false) String email) {
        return cartService.getOrder(orderNumber, email);
    }

    public record CheckoutRequest(
            @NotBlank @Size(max = 120) String customerName,
            @NotBlank @Email @Size(max = 180) String email,
            @NotBlank @Size(max = 300) String address,
            @NotBlank @Size(max = 80) String city,
            @NotBlank @Size(max = 30) String phone
    ) {
    }
}
