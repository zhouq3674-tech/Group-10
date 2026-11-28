package com.iems5731.lululemon.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.iems5731.lululemon.model.Product;
import com.iems5731.lululemon.model.ProductVariant;
import com.iems5731.lululemon.repository.ProductRepository;
import com.iems5731.lululemon.repository.ProductVariantRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Component
public class CatalogSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(CatalogSeeder.class);

    private final ProductRepository productRepository;
    private final ObjectMapper objectMapper;

    private final ProductVariantRepository variantRepository;

    public CatalogSeeder(ProductRepository productRepository, ProductVariantRepository variantRepository,
                         ObjectMapper objectMapper) {
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        long existing = productRepository.count();
        if (existing > 0) {
            log.info("Catalog already contains {} products; seed skipped.", existing);
            repairMissingStock();
            repairVariantImages();
            repairProductMetadata();
            ensureSimulatedSizeCoverage();
            return;
        }
        try (InputStream stream = getClass().getResourceAsStream("/data/catalog.json")) {
            if (stream == null) {
                throw new IllegalStateException("Missing catalog seed: /data/catalog.json");
            }
            JsonNode root = objectMapper.readTree(stream);
            List<Product> products = new ArrayList<>();
            for (JsonNode node : root.path("products")) {
                products.add(toProduct(node));
            }
            productRepository.saveAll(products);
            log.info("Seeded {} products from the lululemon UAE dataset.", products.size());
        }
        ensureSimulatedSizeCoverage();
    }

    /** Only fills variants whose stock_quantity is NULL (added by schema update); never overwrites real stock. */
    private void repairMissingStock() {
        int repaired = variantRepository.fillMissingStock("inStock", ProductVariant.IN_STOCK_QUANTITY)
                + variantRepository.fillMissingStock("lowStock", ProductVariant.LOW_STOCK_QUANTITY)
                + variantRepository.zeroRemainingMissingStock();
        if (repaired > 0) {
            log.info("Initialised stock quantity for {} variants from stockStatus.", repaired);
        }
    }

    /** Backfills colour-specific image URLs for databases created before the variant image schema. */
    private void repairVariantImages() throws Exception {
        Map<String, ProductVariant> byOptionCode = variantRepository.findAll().stream()
                .collect(Collectors.toMap(ProductVariant::getOptionCode, Function.identity()));
        List<ProductVariant> changed = new ArrayList<>();
        try (InputStream stream = getClass().getResourceAsStream("/data/catalog.json")) {
            if (stream == null) {
                return;
            }
            JsonNode root = objectMapper.readTree(stream);
            for (JsonNode product : root.path("products")) {
                for (JsonNode option : product.path("variants")) {
                    ProductVariant variant = byOptionCode.get(text(option, "optionCode"));
                    if (variant == null) {
                        continue;
                    }
                    String image = text(option, "imageUrl");
                    String alternate = text(option, "alternateImageUrl");
                    if (!java.util.Objects.equals(variant.getImageUrl(), image)
                            || !java.util.Objects.equals(variant.getAlternateImageUrl(), alternate)) {
                        variant.setStyleCode(text(option, "styleCode"));
                        variant.setImageUrl(image);
                        variant.setAlternateImageUrl(alternate);
                        changed.add(variant);
                    }
                }
            }
        }
        if (!changed.isEmpty()) {
            variantRepository.saveAll(changed);
            log.info("Updated colour-specific images for {} variants.", changed.size());
        }
    }

    /** Reclassifies products when the catalog gender/primary-category rules are corrected. */
    private void repairProductMetadata() throws Exception {
        Map<String, Product> byId = productRepository.findAll().stream()
                .collect(Collectors.toMap(Product::getBaseProduct, Function.identity()));
        List<Product> changed = new ArrayList<>();
        try (InputStream stream = getClass().getResourceAsStream("/data/catalog.json")) {
            if (stream == null) {
                return;
            }
            JsonNode root = objectMapper.readTree(stream);
            for (JsonNode node : root.path("products")) {
                Product product = byId.get(text(node, "baseProduct"));
                if (product == null) {
                    continue;
                }
                String gender = text(node, "gender");
                String category = text(node, "primaryCategory");
                if (!java.util.Objects.equals(product.getGender(), gender)
                        || !java.util.Objects.equals(product.getPrimaryCategory(), category)) {
                    product.setGender(gender);
                    product.setPrimaryCategory(category);
                    changed.add(product);
                }
            }
        }
        if (!changed.isEmpty()) {
            productRepository.saveAll(changed);
            log.info("Updated classification for {} products.", changed.size());
        }
    }

    /**
     * The API snapshot often contains only one purchased size per colour. Add a deterministic
     * local size matrix so every colour can be explored through the same selectors and inventory
     * rules used by checkout.
     */
    private void ensureSimulatedSizeCoverage() {
        List<ProductVariant> additions = new ArrayList<>();
        for (Product product : productRepository.findAll()) {
            List<String> sizePlan = simulatedSizePlan(product);
            if (sizePlan.size() < 2) {
                continue;
            }
            Map<String, ProductVariant> templates = new LinkedHashMap<>();
            Map<String, Set<String>> existingSizes = new LinkedHashMap<>();
            for (ProductVariant variant : product.getVariants()) {
                if (variant.getColorName() == null || variant.getColorName().isBlank()) {
                    continue;
                }
                templates.putIfAbsent(variant.getColorName(), variant);
                existingSizes.computeIfAbsent(variant.getColorName(), ignored -> new LinkedHashSet<>())
                        .add(variant.getSize());
            }
            for (Map.Entry<String, ProductVariant> entry : templates.entrySet()) {
                ProductVariant template = entry.getValue();
                Set<String> current = existingSizes.get(entry.getKey());
                for (String size : sizePlan) {
                    if (current.contains(size)) {
                        continue;
                    }
                    int stock = simulatedStock(product, entry.getKey(), size);
                    String status = stock == 0 ? "outOfStock" : stock <= 5 ? "lowStock" : "inStock";
                    ProductVariant variant = new ProductVariant();
                    variant.setOptionCode(simulatedOptionCode(product, template, size));
                    variant.setProduct(product);
                    variant.setStyleCode(template.getStyleCode());
                    variant.setColorName(template.getColorName());
                    variant.setColorValue(template.getColorValue());
                    variant.setImageUrl(template.getImageUrl());
                    variant.setAlternateImageUrl(template.getAlternateImageUrl());
                    variant.setSize(size);
                    variant.setStockStatus(status);
                    variant.setSellable(stock > 0);
                    variant.setPrice(template.getPrice());
                    variant.setStockQuantity(stock);
                    additions.add(variant);
                }
            }
        }
        if (!additions.isEmpty()) {
            variantRepository.saveAll(additions);
            log.info("Added {} deterministic size-matrix variants with simulated stock.", additions.size());
        }
    }

    private List<String> simulatedSizePlan(Product product) {
        Set<String> sizes = product.getVariants().stream()
                .map(ProductVariant::getSize)
                .filter(Objects::nonNull)
                .map(size -> size.toUpperCase(Locale.ROOT))
                .collect(java.util.stream.Collectors.toCollection(LinkedHashSet::new));
        if (sizes.isEmpty() || sizes.stream().allMatch(CatalogSeeder::isOneSize)) {
            return List.of();
        }
        if (sizes.stream().allMatch(size -> size.matches("\\d{2}[A-Z]{1,3}"))) {
            return sizes.stream().sorted().toList();
        }
        String context = (product.getName() + " " + product.getPrimaryCategory() + " "
                + product.getCategoriesText()).toLowerCase(Locale.ROOT);
        boolean footwear = context.matches(".*(shoe|sneaker|sandal|slide|loafer).*");
        if (footwear) {
            return List.of("6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10");
        }
        boolean accessory = context.contains("accessor")
                || context.contains(" bag")
                || context.contains("equipment")
                || context.contains("bottle")
                || context.contains("mat");
        long numericCount = sizes.stream().filter(CatalogSeeder::isNumericSize).count();
        long alphaCount = sizes.stream()
                .filter(size -> size.matches("(XXS|XS|S|M|L|XL|XXL|XXXL)"))
                .count();
        if (accessory && numericCount > 0 && numericCount >= alphaCount) {
            return sizes.stream().sorted(sizeComparator()).toList();
        }
        if (alphaCount >= numericCount && alphaCount > 0) {
            return List.of("XXS", "XS", "S", "M", "L", "XL", "XXL");
        }
        if (numericCount > 0) {
            List<Integer> numbers = sizes.stream()
                    .filter(CatalogSeeder::isNumericSize)
                    .map(size -> (int) Math.floor(Double.parseDouble(size)))
                    .toList();
            int minimum = numbers.stream().min(Integer::compareTo).orElse(0);
            int maximum = numbers.stream().max(Integer::compareTo).orElse(0);
            if (minimum >= 26 && maximum <= 46) {
                return List.of("28", "30", "32", "34", "36", "38", "40");
            }
            if (maximum <= 20) {
                return List.of("0", "2", "4", "6", "8", "10", "12", "14", "16");
            }
        }
        return sizes.stream().sorted(sizeComparator()).toList();
    }

    private static boolean isOneSize(String size) {
        return Set.of("O/S", "ONE SIZE", "OS", "ONESIZE").contains(size);
    }

    private static boolean isNumericSize(String size) {
        return size.matches("\\d+(?:\\.\\d+)?");
    }

    private static Comparator<String> sizeComparator() {
        List<String> order = List.of(
                "XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL",
                "0", "2", "4", "6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10",
                "12", "14", "16", "18", "20", "28", "30", "32", "34", "36", "38", "40"
        );
        return Comparator.comparingInt((String size) -> {
            int index = order.indexOf(size);
            return index < 0 ? 10_000 : index;
        }).thenComparing(Comparator.naturalOrder());
    }

    private int simulatedStock(Product product, String colorName, String size) {
        int bucket = Math.floorMod(Objects.hash(product.getBaseProduct(), colorName, size), 100);
        if (bucket < 10) {
            return 0;
        }
        if (bucket < 32) {
            return 1 + bucket % 5;
        }
        return 8 + bucket % 28;
    }

    private String simulatedOptionCode(Product product, ProductVariant template, String size) {
        String style = template.getStyleCode() == null ? "STYLE" : template.getStyleCode();
        String normalizedSize = size.replaceAll("[^A-Za-z0-9]", "X");
        return "SIM-" + product.getBaseProduct() + "-" + style + "-" + normalizedSize;
    }

    private Product toProduct(JsonNode node) {
        Product product = new Product();
        product.setBaseProduct(text(node, "baseProduct"));
        product.setName(text(node, "name"));
        product.setUrlName(text(node, "urlName"));
        product.setCurrency(text(node, "currency"));
        product.setPrice(decimal(node, "price"));
        product.setBadges(text(node, "badges"));
        product.setGender(text(node, "gender"));
        product.setPrimaryCategory(text(node, "primaryCategory"));
        product.setCategoriesText(text(node, "categoriesText"));
        product.setDescription(text(node, "description"));
        product.setImageUrl(text(node, "imageUrl"));
        product.setAlternateImageUrl(text(node, "alternateImageUrl"));

        LinkedHashSet<String> codes = new LinkedHashSet<>();
        node.path("categoryCodes").forEach(code -> codes.add(code.asText()));
        product.setCategoryCodes(codes);

        List<ProductVariant> variants = new ArrayList<>();
        for (JsonNode option : node.path("variants")) {
            ProductVariant variant = new ProductVariant();
            variant.setOptionCode(text(option, "optionCode"));
            variant.setProduct(product);
            variant.setStyleCode(text(option, "styleCode"));
            variant.setColorName(text(option, "colorName"));
            variant.setColorValue(text(option, "colorValue"));
            variant.setImageUrl(text(option, "imageUrl"));
            variant.setAlternateImageUrl(text(option, "alternateImageUrl"));
            variant.setSize(text(option, "size"));
            variant.setStockStatus(text(option, "stockStatus"));
            variant.setSellable(option.path("sellable").asBoolean(false));
            variant.setPrice(decimal(option, "price"));
            variant.setStockQuantity(variant.isSellable()
                    ? ProductVariant.defaultStockFor(variant.getStockStatus()) : 0);
            variants.add(variant);
        }
        product.setVariants(variants);
        return product;
    }

    private String text(JsonNode node, String field) {
        JsonNode value = node.get(field);
        return value == null || value.isNull() ? null : value.asText();
    }

    private BigDecimal decimal(JsonNode node, String field) {
        return BigDecimal.valueOf(node.path(field).asDouble());
    }
}
