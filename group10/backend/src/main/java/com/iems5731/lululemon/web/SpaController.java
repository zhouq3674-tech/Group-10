package com.iems5731.lululemon.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {

    @GetMapping({
            "/",
            "/women",
            "/men",
            "/accessories",
            "/shop",
            "/search",
            "/sale",
            "/c/on-sale",
            "/product/{id}",
            "/cart",
            "/checkout",
            "/account",
            "/order-status",
            "/demo-payment",
            "/wishlist",
            "/stores",
            "/stores/{id}",
            "/help",
            "/info/{slug}",
            "/order/{orderNumber}"
    })
    public String index() {
        return "forward:/index.html";
    }
}
