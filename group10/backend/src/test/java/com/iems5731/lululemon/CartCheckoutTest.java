package com.iems5731.lululemon;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.iems5731.lululemon.model.Product;
import com.iems5731.lululemon.model.ProductVariant;
import com.iems5731.lululemon.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CartCheckoutTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void cartCanCreateAndRetrieveAnOrder() throws Exception {
        Product product = productRepository.findAll().stream()
                .filter(item -> item.getVariants().stream().anyMatch(ProductVariant::isSellable))
                .findFirst()
                .orElseThrow();
        ProductVariant variant = product.getVariants().stream()
                .filter(ProductVariant::isSellable)
                .findFirst()
                .orElseThrow();
        String cartId = "integration-cart-20261125";

        String addBody = objectMapper.writeValueAsString(Map.of(
                "productId", product.getBaseProduct(),
                "variantId", variant.getOptionCode(),
                "quantity", 1
        ));
        mockMvc.perform(post("/api/cart/{cartId}/items", cartId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(addBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.itemCount", is(1)));

        String checkoutBody = objectMapper.writeValueAsString(Map.of(
                "customerName", "Demo Student",
                "email", "student@example.com",
                "address", "1 University Avenue",
                "city", "Dubai",
                "phone", "0500000000"
        ));
        mockMvc.perform(post("/api/cart/{cartId}/checkout", cartId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(checkoutBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("CONFIRMED")))
                .andExpect(jsonPath("$.lines.length()", is(1)));
    }

    @Test
    void cartUsesTheSelectedVariantImageAndRejectsQuantityAboveStock() throws Exception {
        Product product = productRepository.findById("PROD11680058_LULU").orElseThrow();
        ProductVariant variant = product.getVariants().stream()
                .filter(ProductVariant::isSellable)
                .findFirst()
                .orElseThrow();
        jdbcTemplate.update("update product_variant set stock_quantity = 1, stock_status = 'lowStock', "
                + "sellable = true where option_code = ?", variant.getOptionCode());
        String cartId = "cart-stock-image-20261125";

        mockMvc.perform(post("/api/cart/{cartId}/items", cartId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "productId", product.getBaseProduct(),
                                "variantId", variant.getOptionCode(),
                                "quantity", 1))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lines[0].imageUrl", is(variant.getImageUrl())))
                .andExpect(jsonPath("$.lines[0].stockQuantity", is(1)));

        var lines = objectMapper.readTree(mockMvc.perform(
                        org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                                .get("/api/cart/{cartId}", cartId))
                .andReturn().getResponse().getContentAsString()).path("lines");
        long itemId = lines.get(0).path("id").asLong();
        mockMvc.perform(patch("/api/cart/{cartId}/items/{itemId}", cartId, itemId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("quantity", 2))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.title", is("Insufficient stock")))
                .andExpect(jsonPath("$.available", is(1)));
    }
}
