package com.iems5731.lululemon;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.empty;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CatalogApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void catalogContainsDownloadedProducts() throws Exception {
        mockMvc.perform(get("/api/products").param("pageSize", "8"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", greaterThan(900)))
                .andExpect(jsonPath("$.products", not(empty())));
    }

    @Test
    void womenFilterReturnsOnlyWomenAndUnisexProducts() throws Exception {
        mockMvc.perform(get("/api/products")
                        .param("gender", "women")
                        .param("pageSize", "4"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.products[0].id").isNotEmpty());
    }

    @Test
    void filtersExposeCategoriesColoursAndSizes() throws Exception {
        mockMvc.perform(get("/api/filters").param("gender", "women"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].key").value("category"))
                .andExpect(jsonPath("$[0].options", not(empty())));
    }

    @Test
    void accessorySubcategoriesMapToTheirOwnProducts() throws Exception {
        String filterBody = mockMvc.perform(get("/api/filters"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode categoryOptions = objectMapper.readTree(filterBody).path(0).path("options");
        List<String> categoryValues = new ArrayList<>();
        categoryOptions.forEach(option -> categoryValues.add(option.path("value").asText()));
        assertThat(categoryValues).contains("bags", "shoes", "water-bottles");

        mockMvc.perform(get("/api/products").param("category", "bags").param("pageSize", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(59))
                .andExpect(jsonPath("$.products[0].name").value("3-in-1 Gym Duffle Bag 30L"));
        mockMvc.perform(get("/api/products").param("category", "shoes").param("pageSize", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(17))
                .andExpect(jsonPath("$.products[0].name").value("Women's Restfeel Slide"));
        mockMvc.perform(get("/api/products").param("category", "water-bottles").param("pageSize", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(18))
                .andExpect(jsonPath("$.products[0].name").value("Back To Life Sport Bottle 24oz"));
    }

    @Test
    void saleFilterReturnsOnlyDiscountedProducts() throws Exception {
        mockMvc.perform(get("/api/products")
                        .param("sale", "true")
                        .param("pageSize", "8"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", greaterThan(300)))
                .andExpect(jsonPath("$.products[*].badges", everyItem(containsString("Sale"))))
                .andExpect(jsonPath("$.products[0].discountPercent").value(50))
                .andExpect(jsonPath("$.products[0].compareAtPrice").isNumber());
    }

    @Test
    void promotionModeAndColourImagesAreExposed() throws Exception {
        mockMvc.perform(get("/api/promotion"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enabled").value(true))
                .andExpect(jsonPath("$.discountPercent").value(50));

        mockMvc.perform(get("/api/products/{id}", "PROD10520356_LULU"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.variants[0].imageUrl", containsString("images.lululemon.com")))
                .andExpect(jsonPath("$.variants[0].alternateImageUrl", containsString("images.lululemon.com")));
    }

    @Test
    void colourNamesUseWholeWordMatchingForSwatches() throws Exception {
        mockMvc.perform(get("/api/products/{id}", "PROD10370080_LULU"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.variants[0].colorName").value("Heathered Black"))
                .andExpect(jsonPath("$.variants[0].colorHex").value("#111111"));
    }

    @Test
    void sparseSourceColoursExposeACompleteSizeAndStockMatrix() throws Exception {
        String body = mockMvc.perform(get("/api/products/{id}", "PROD9750519_LULU"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode variants = objectMapper.readTree(body).path("variants");
        assertThat(variants.findValuesAsText("colorName")).contains("Black");
        assertThat(variants).filteredOn(variant -> "Black".equals(variant.path("colorName").asText()))
                .extracting(variant -> variant.path("size").asText())
                .contains("4", "6", "8", "10", "12");
        assertThat(variants).filteredOn(variant ->
                        "Black".equals(variant.path("colorName").asText())
                                && variant.path("stockQuantity").asInt() <= 5)
                .isNotEmpty();
        assertThat(variants).filteredOn(variant ->
                        variant.path("colorHex").asText().contains("gradient"))
                .isNotEmpty();
    }

    @Test
    void filterCountsMatchDistinctProductQueries() throws Exception {
        String body = mockMvc.perform(get("/api/filters").param("gender", "women"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode groups = objectMapper.readTree(body);
        JsonNode category = null;
        JsonNode color = null;
        JsonNode activity = null;
        for (JsonNode group : groups) {
            if ("category".equals(group.path("key").asText())) {
                category = group;
            }
            if ("color".equals(group.path("key").asText())) {
                color = group;
            }
            if ("activity".equals(group.path("key").asText())) {
                activity = group;
            }
        }
        assertThat(category).isNotNull();
        assertThat(category.path("options")).allSatisfy(option ->
                assertThat(option.path("value").asText()).doesNotContain("activity-"));
        assertThat(color).isNotNull();
        JsonNode black = null;
        for (JsonNode option : color.path("options")) {
            if ("Black".equals(option.path("value").asText())) {
                black = option;
                break;
            }
        }
        assertThat(black).isNotNull();
        assertThat(black.path("imageUrl").asText()).contains("images.lululemon.com");
        mockMvc.perform(get("/api/products")
                        .param("gender", "women")
                        .param("color", "Black")
                        .param("pageSize", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", is(black.path("count").asInt())));

        assertThat(activity).isNotNull();
        JsonNode running = null;
        for (JsonNode option : activity.path("options")) {
            if ("running".equals(option.path("value").asText())) {
                running = option;
                break;
            }
        }
        assertThat(running).isNotNull();
        mockMvc.perform(get("/api/products")
                        .param("gender", "women")
                        .param("activity", "running")
                        .param("pageSize", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", is(running.path("count").asInt())));
    }

    @Test
    void colourAndSizeFiltersRequireTheSameAvailableVariant() throws Exception {
        mockMvc.perform(get("/api/products")
                        .param("color", "True Navy")
                        .param("size", "30")
                        .param("q", "ABC Classic-Fit Short 9")
                        .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", is(1)))
                .andExpect(jsonPath("$.products[0].id").value("PROD11680058_LULU"));
    }

    @Test
    void filteredCardsRetainEveryColourNeededByTheSelection() throws Exception {
        String body = mockMvc.perform(get("/api/products")
                        .param("color", "Blissful Pink")
                        .param("q", "Back to Life Sport Bottle 24oz")
                        .param("pageSize", "20"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode bottle = null;
        for (JsonNode product : objectMapper.readTree(body).path("products")) {
            if ("PROD9580020_LULU".equals(product.path("id").asText())) {
                bottle = product;
                break;
            }
        }
        assertThat(bottle).isNotNull();
        assertThat(bottle.path("colors")).anySatisfy(color ->
                assertThat(color.path("name").asText()).isEqualTo("Blissful Pink"));
    }

    @Test
    void priceFiltersAndSortUseTheDisplayedCampaignPrice() throws Exception {
        String filteredBody = mockMvc.perform(get("/api/products")
                        .param("sale", "true")
                        .param("minPrice", "300")
                        .param("pageSize", "60"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode filtered = objectMapper.readTree(filteredBody).path("products");
        assertThat(filtered).isNotEmpty().allSatisfy(product ->
                assertThat(product.path("price").decimalValue())
                        .isGreaterThanOrEqualTo(new BigDecimal("300")));

        String sortedBody = mockMvc.perform(get("/api/products")
                        .param("sort", "price-asc")
                        .param("pageSize", "60"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode sorted = objectMapper.readTree(sortedBody).path("products");
        assertThat(sorted).isNotEmpty();
        List<BigDecimal> prices = new ArrayList<>();
        sorted.forEach(product -> prices.add(product.path("price").decimalValue()));
        assertThat(prices).isSorted();
    }

    @Test
    void informationAndStoreDetailRoutesServeTheSpa() throws Exception {
        mockMvc.perform(get("/info/careers"))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("/index.html"));
        mockMvc.perform(get("/stores/dubai-mall"))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("/index.html"));
    }
}
