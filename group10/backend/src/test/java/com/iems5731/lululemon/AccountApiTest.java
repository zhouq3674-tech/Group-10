package com.iems5731.lululemon;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.iems5731.lululemon.model.Product;
import com.iems5731.lululemon.model.ProductVariant;
import com.iems5731.lululemon.repository.CustomerOrderRepository;
import com.iems5731.lululemon.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AccountApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CustomerOrderRepository orderRepository;

    @Autowired
    private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @Test
    void accountEndpointsRequireToken() throws Exception {
        mockMvc.perform(get("/api/account/wishlist")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/account/addresses")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/account/orders")).andExpect(status().isUnauthorized());
    }

    @Test
    void wishlistCrudIsScopedToMember() throws Exception {
        String alice = registerToken();
        String bob = registerToken();
        String first = sellableProduct(0).getBaseProduct();
        String second = sellableProduct(1).getBaseProduct();

        for (String productId : List.of(first, second, first)) { // re-adding is idempotent
            mockMvc.perform(post("/api/account/wishlist").header(HttpHeaders.AUTHORIZATION, alice)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json(Map.of("productId", productId))))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.product.id", is(productId)))
                    .andExpect(jsonPath("$.product.name", notNullValue()));
        }
        mockMvc.perform(get("/api/account/wishlist").header(HttpHeaders.AUTHORIZATION, alice))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", is(2)))
                .andExpect(jsonPath("$[0].product.price", notNullValue()));

        // Unknown product, Bob's empty list, and Bob cannot delete Alice's entry.
        mockMvc.perform(post("/api/account/wishlist").header(HttpHeaders.AUTHORIZATION, alice)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("productId", "no-such-product"))))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/account/wishlist").header(HttpHeaders.AUTHORIZATION, bob))
                .andExpect(jsonPath("$.length()", is(0)));
        mockMvc.perform(delete("/api/account/wishlist/{id}", first).header(HttpHeaders.AUTHORIZATION, bob))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/account/wishlist/{id}", first).header(HttpHeaders.AUTHORIZATION, alice))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/account/wishlist").header(HttpHeaders.AUTHORIZATION, alice))
                .andExpect(jsonPath("$.length()", is(1)))
                .andExpect(jsonPath("$[0].productId", is(second)));
    }

    @Test
    void addressesKeepExactlyOneDefaultAndAreScopedToMember() throws Exception {
        String alice = registerToken();
        String bob = registerToken();

        long home = createAddress(alice, address("Home", null));      // first address becomes default
        long work = createAddress(alice, address("Work", false));
        mockMvc.perform(get("/api/account/addresses").header(HttpHeaders.AUTHORIZATION, alice))
                .andExpect(jsonPath("$.length()", is(2)))
                .andExpect(jsonPath("$[0].id", is((int) home)))
                .andExpect(jsonPath("$[0].defaultAddress", is(true)))
                .andExpect(jsonPath("$[1].defaultAddress", is(false)));

        // A new default address clears the previous one.
        long gym = createAddress(alice, address("Gym", true));
        mockMvc.perform(get("/api/account/addresses").header(HttpHeaders.AUTHORIZATION, alice))
                .andExpect(jsonPath("$[0].id", is((int) gym)))
                .andExpect(jsonPath("$[?(@.defaultAddress == true)]", hasSize(1)));

        // Update can switch the default too.
        mockMvc.perform(put("/api/account/addresses/{id}", work).header(HttpHeaders.AUTHORIZATION, alice)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(address("Work HQ", true))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recipientName", is("Work HQ")))
                .andExpect(jsonPath("$.defaultAddress", is(true)));

        // Bean Validation rejects bad input.
        mockMvc.perform(post("/api/account/addresses").header(HttpHeaders.AUTHORIZATION, alice)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("recipientName", "", "address", "x", "city", "y", "phone", "abc"))))
                .andExpect(status().isBadRequest());

        // Bob can neither see, update, nor delete Alice's addresses.
        mockMvc.perform(get("/api/account/addresses").header(HttpHeaders.AUTHORIZATION, bob))
                .andExpect(jsonPath("$.length()", is(0)));
        mockMvc.perform(put("/api/account/addresses/{id}", home).header(HttpHeaders.AUTHORIZATION, bob)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(address("Hijack", true))))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/account/addresses/{id}", home).header(HttpHeaders.AUTHORIZATION, bob))
                .andExpect(status().isNotFound());

        // Deleting the default promotes another address.
        mockMvc.perform(delete("/api/account/addresses/{id}", work).header(HttpHeaders.AUTHORIZATION, alice))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/account/addresses").header(HttpHeaders.AUTHORIZATION, alice))
                .andExpect(jsonPath("$.length()", is(2)))
                .andExpect(jsonPath("$[0].defaultAddress", is(true)))
                .andExpect(jsonPath("$[1].defaultAddress", is(false)));
    }

    @Test
    void orderHistoryShowsOnlyMembersOwnOrdersNewestFirstAndGuestCheckoutStillWorks() throws Exception {
        String alice = registerToken();
        String bob = registerToken();

        String older = checkout(alice);
        String newer = checkout(alice);
        String bobs = checkout(bob);
        String guest = checkout(null);

        assertThat(orderRepository.findById(guest).orElseThrow().getMember()).isNull();
        // Guest order lookup remains backward compatible without email, and validates email when supplied.
        mockMvc.perform(get("/api/orders/{n}", guest))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderNumber", is(guest)));
        mockMvc.perform(get("/api/orders/{n}", guest).param("email", "buyer@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderNumber", is(guest)));
        mockMvc.perform(get("/api/orders/{n}", guest).param("email", "wrong@example.com"))
                .andExpect(status().isNotFound());

        String body = mockMvc.perform(get("/api/account/orders").header(HttpHeaders.AUTHORIZATION, alice))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", is(2)))
                .andReturn().getResponse().getContentAsString();
        var orders = objectMapper.readTree(body);
        assertThat(List.of(orders.get(0).path("orderNumber").asText(), orders.get(1).path("orderNumber").asText()))
                .containsExactlyInAnyOrder(older, newer)
                .doesNotContain(bobs, guest);
        assertThat(orders.get(0).path("createdAt").asText())
                .isGreaterThanOrEqualTo(orders.get(1).path("createdAt").asText());

        mockMvc.perform(get("/api/account/orders").header(HttpHeaders.AUTHORIZATION, bob))
                .andExpect(jsonPath("$.length()", is(1)))
                .andExpect(jsonPath("$[0].orderNumber", is(bobs)));
    }

    private String registerToken() throws Exception {
        String email = "member-" + UUID.randomUUID() + "@example.com";
        String body = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", email, "password", "s3cure-pass!",
                                "firstName", "Test", "lastName", "Member"))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + objectMapper.readTree(body).path("accessToken").asText();
    }

    private Product sellableProduct(int skip) {
        return productRepository.findAll().stream()
                .filter(p -> p.getVariants().stream().anyMatch(ProductVariant::isSellable))
                .skip(skip)
                .findFirst()
                .orElseThrow();
    }

    /** Adds one sellable item to a fresh cart and checks out; token may be null for guest checkout. */
    private String checkout(String token) throws Exception {
        Product product = sellableProduct(0);
        ProductVariant variant = product.getVariants().stream()
                .filter(ProductVariant::isSellable).findFirst().orElseThrow();
        // Keep enough stock so repeated checkouts here don't depend on the seeded low-stock value.
        jdbcTemplate.update("update product_variant set stock_quantity = 100, "
                        + "stock_status = 'inStock' where option_code = ?",
                variant.getOptionCode());
        String cartId = "acct-cart-" + UUID.randomUUID();
        mockMvc.perform(post("/api/cart/{cartId}/items", cartId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("productId", product.getBaseProduct(),
                                "variantId", variant.getOptionCode(), "quantity", 1))))
                .andExpect(status().isOk());
        var request = post("/api/cart/{cartId}/checkout", cartId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("customerName", "Test Member", "email", "buyer@example.com",
                        "address", "1 University Avenue", "city", "Dubai", "phone", "0500000000")));
        if (token != null) {
            request.header(HttpHeaders.AUTHORIZATION, token);
        }
        String body = mockMvc.perform(request)
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body).path("orderNumber").asText();
    }

    private Map<String, Object> address(String recipient, Boolean makeDefault) {
        Map<String, Object> map = new HashMap<>(Map.of("recipientName", recipient,
                "address", "1 University Avenue", "city", "Dubai", "phone", "+971 50 000 0000"));
        if (makeDefault != null) {
            map.put("defaultAddress", makeDefault);
        }
        return map;
    }

    private long createAddress(String token, Map<String, Object> body) throws Exception {
        String response = mockMvc.perform(post("/api/account/addresses")
                        .header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(body)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).path("id").asLong();
    }

    private String json(Object value) throws Exception {
        return objectMapper.writeValueAsString(value);
    }
}
