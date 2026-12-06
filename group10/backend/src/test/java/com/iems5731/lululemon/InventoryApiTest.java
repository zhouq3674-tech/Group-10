package com.iems5731.lululemon;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.iems5731.lululemon.model.ProductVariant;
import com.iems5731.lululemon.repository.CartItemRepository;
import com.iems5731.lululemon.repository.CustomerOrderRepository;
import com.iems5731.lululemon.repository.ProductRepository;
import com.iems5731.lululemon.repository.ProductVariantRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Uses products from the end of the catalog and sets their stock explicitly, so it does not
 * interfere with other test classes that share the same in-memory database.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class InventoryApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductVariantRepository variantRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private CustomerOrderRepository orderRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void seededStockMatchesStockStatus() {
        assertThat(variantRepository.findAll()).allSatisfy(v -> {
            assertThat(v.getStockQuantity()).isGreaterThanOrEqualTo(0);
            if (!v.isSellable()) {
                assertThat(v.getStockQuantity()).isZero();
            } else if ("lowStock".equals(v.getStockStatus())) {
                assertThat(v.getStockQuantity()).isBetween(1, 5);
            } else {
                assertThat(v.getStockQuantity()).isGreaterThanOrEqualTo(5);
            }
        });
    }

    @Test
    void successfulCheckoutDecrementsStockForGuestAndMember() throws Exception {
        Pick pick = picks(0, 1).get(0);
        setStock(pick.variantId(), 5);

        checkout(newCart(Map.of(pick, 2)), null).andExpect(status().isOk());
        assertThat(stock(pick.variantId())).isEqualTo(3);

        // Exactly the remaining stock is allowed and leaves zero, never negative.
        checkout(newCart(Map.of(pick, 3)), registerToken()).andExpect(status().isOk());
        assertThat(stock(pick.variantId())).isZero();

        setStock(pick.variantId(), 1);
        String staleCart = newCart(Map.of(pick, 1));
        setStock(pick.variantId(), 0);
        checkout(staleCart, null)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.variantId", is(pick.variantId())))
                .andExpect(jsonPath("$.available", is(0)));
        assertThat(stock(pick.variantId())).isZero();
    }

    @Test
    void failedCheckoutRollsBackWholeOrder() throws Exception {
        List<Pick> pair = picks(1, 2);
        Pick plenty = pair.get(0);
        Pick scarce = pair.get(1);
        setStock(plenty.variantId(), 10);
        setStock(scarce.variantId(), 1);
        long ordersBefore = orderRepository.count();

        String cartId = newCart(Map.of(plenty, 2, scarce, 1));
        setStock(scarce.variantId(), 0);
        checkout(cartId, null)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.title", is("Insufficient stock")));

        // Nothing changed: stock untouched, no order created, cart kept for the shopper to fix.
        assertThat(stock(plenty.variantId())).isEqualTo(10);
        assertThat(stock(scarce.variantId())).isZero();
        assertThat(orderRepository.count()).isEqualTo(ordersBefore);
        assertThat(cartItemRepository.findByCartIdOrderByCreatedAtDesc(cartId)).hasSize(2);
    }

    private record Pick(String productId, String variantId) {
    }

    /** One sellable variant from each of `count` distinct products, counting back from the catalog's end. */
    private List<Pick> picks(int skipFromEnd, int count) {
        List<Pick> all = productRepository.findAll().stream()
                .filter(p -> p.getVariants().stream().anyMatch(ProductVariant::isSellable))
                .map(p -> new Pick(p.getBaseProduct(), p.getVariants().stream()
                        .filter(ProductVariant::isSellable).findFirst().orElseThrow().getOptionCode()))
                .toList();
        int from = all.size() - skipFromEnd - count;
        return all.subList(from, from + count);
    }

    private void setStock(String variantId, int quantity) {
        jdbcTemplate.update("update product_variant set stock_quantity = ? where option_code = ?", quantity, variantId);
    }

    private int stock(String variantId) {
        return variantRepository.currentStock(variantId);
    }

    private String newCart(Map<Pick, Integer> lines) throws Exception {
        String cartId = "inv-cart-" + UUID.randomUUID();
        for (var line : lines.entrySet()) {
            mockMvc.perform(post("/api/cart/{cartId}/items", cartId)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json(Map.of("productId", line.getKey().productId(),
                                    "variantId", line.getKey().variantId(), "quantity", line.getValue()))))
                    .andExpect(status().isOk());
        }
        return cartId;
    }

    private ResultActions checkout(String cartId, String token) throws Exception {
        var request = post("/api/cart/{cartId}/checkout", cartId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("customerName", "Stock Tester", "email", "stock@example.com",
                        "address", "1 University Avenue", "city", "Dubai", "phone", "0500000000")));
        if (token != null) {
            request.header(HttpHeaders.AUTHORIZATION, token);
        }
        return mockMvc.perform(request);
    }

    private String registerToken() throws Exception {
        String body = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", "rev-" + UUID.randomUUID() + "@example.com",
                                "password", "s3cure-pass!", "firstName", "Rita", "lastName", "Reviewer"))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + objectMapper.readTree(body).path("accessToken").asText();
    }

    private String json(Object value) throws Exception {
        return objectMapper.writeValueAsString(value);
    }
}
