package com.iems5731.lululemon.service;

import com.iems5731.lululemon.api.dto.CatalogPageDto;
import com.iems5731.lululemon.api.dto.FilterGroupDto;
import com.iems5731.lululemon.api.dto.ProductCardDto;
import com.iems5731.lululemon.api.dto.ProductDetailDto;
import com.iems5731.lululemon.model.Product;
import com.iems5731.lululemon.model.ProductVariant;
import com.iems5731.lululemon.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Objects;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class CatalogService {

    private static final Map<String, String> CATEGORY_LABELS = Map.ofEntries(
            Map.entry("womens-leggings", "Women's leggings"),
            Map.entry("womens-sports-bras", "Sports bras"),
            Map.entry("womens-pants", "Women's pants"),
            Map.entry("womens-tank-tops", "Women's tank tops"),
            Map.entry("womens-coats-and-jackets", "Women's coats and jackets"),
            Map.entry("womens-shorts", "Women's shorts"),
            Map.entry("womens-joggers", "Women's joggers"),
            Map.entry("womens-t-shirts", "Women's T-shirts"),
            Map.entry("womens-dresses", "Women's dresses"),
            Map.entry("womens-skirts", "Women's skirts"),
            Map.entry("womens-hoodies-and-sweatshirts", "Women's hoodies and sweatshirts"),
            Map.entry("women-activity-running", "Running"),
            Map.entry("women-activity-yoga", "Yoga"),
            Map.entry("mens-joggers", "Men's joggers"),
            Map.entry("mens-tops", "Men's tops"),
            Map.entry("mens-shorts", "Men's shorts"),
            Map.entry("mens-pants", "Men's pants"),
            Map.entry("mens-trousers", "Men's trousers"),
            Map.entry("mens-socks", "Men's socks"),
            Map.entry("mens-t-shirts", "Men's T-shirts"),
            Map.entry("mens-coats-and-jackets", "Men's coats and jackets"),
            Map.entry("mens-hoodies-and-sweatshirts", "Men's hoodies and sweatshirts"),
            Map.entry("men-activity-training", "Training"),
            Map.entry("accessories", "Accessories"),
            Map.entry("bags", "Bags"),
            Map.entry("shoes", "Shoes"),
            Map.entry("water-bottles", "Water Bottles")
    );

    private final ProductRepository productRepository;
    private final ProductMapper mapper;
    private final PricingService pricingService;

    public CatalogService(ProductRepository productRepository, ProductMapper mapper,
                          PricingService pricingService) {
        this.productRepository = productRepository;
        this.mapper = mapper;
        this.pricingService = pricingService;
    }

    @Transactional(readOnly = true)
    public CatalogPageDto search(
            String gender,
            List<String> category,
            List<String> activity,
            List<String> color,
            List<String> size,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean saleOnly,
            String query,
            String sort,
            int page,
            int pageSize
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(pageSize, 1), 60);
        List<Product> filtered = new ArrayList<>(filtered(
                gender, category, activity, color, size, minPrice, maxPrice, saleOnly, query));
        sort(filtered, sort);

        int from = Math.min(safePage * safeSize, filtered.size());
        int to = Math.min(from + safeSize, filtered.size());
        List<ProductCardDto> cards = filtered.subList(from, to).stream().map(mapper::toCard).toList();
        int totalPages = (int) Math.ceil(filtered.size() / (double) safeSize);
        return new CatalogPageDto(cards, safePage, safeSize, filtered.size(), totalPages);
    }

    @Transactional(readOnly = true)
    public List<ProductCardDto> suggestions(String query, int limit) {
        if (query == null || query.isBlank()) {
            return List.of();
        }
        String needle = query.toLowerCase(Locale.ROOT).trim();
        return productRepository.findAll().stream()
                .filter(product -> product.getName().toLowerCase(Locale.ROOT).contains(needle)
                        || product.getCategoriesText().toLowerCase(Locale.ROOT).contains(needle))
                .limit(Math.min(Math.max(limit, 1), 12))
                .map(mapper::toCard)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductDetailDto getProduct(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Product not found: " + id));
        List<String> categories = new ArrayList<>(product.getCategoryCodes());
        List<Product> related = productRepository.findAll().stream()
                .filter(candidate -> !candidate.getBaseProduct().equals(product.getBaseProduct()))
                .filter(candidate -> Objects.equals(candidate.getGender(), product.getGender()))
                .filter(candidate -> candidate.getCategoryCodes().stream().anyMatch(categories::contains))
                .limit(6)
                .toList();
        return mapper.toDetail(product, related);
    }

    @Transactional(readOnly = true)
    public List<FilterGroupDto> filters(
            String gender,
            List<String> category,
            List<String> activity,
            List<String> color,
            List<String> size,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean saleOnly,
            String query
    ) {
        List<Product> categoryContext = filtered(gender, null, activity, color, size,
                minPrice, maxPrice, saleOnly, query);
        List<Product> activityContext = filtered(gender, category, null, color, size,
                minPrice, maxPrice, saleOnly, query);
        List<Product> colorContext = filtered(gender, category, activity, null, size,
                minPrice, maxPrice, saleOnly, query);
        List<Product> sizeContext = filtered(gender, category, activity, color, null,
                minPrice, maxPrice, saleOnly, query);

        Map<String, Long> categoryCounts = categoryContext.stream()
                .flatMap(this::relevantCategoryCodes)
                .filter(code -> !code.contains("activity-"))
                .filter(CATEGORY_LABELS::containsKey)
                .collect(Collectors.groupingBy(Function.identity(), TreeMap::new, Collectors.counting()));
        List<FilterGroupDto.FilterOptionDto> categories = categoryCounts.entrySet().stream()
                .map(entry -> new FilterGroupDto.FilterOptionDto(
                        CATEGORY_LABELS.get(entry.getKey()), entry.getKey(), entry.getValue(), null, null))
                .toList();

        Map<String, Long> activityCounts = activityContext.stream()
                .flatMap(product -> relevantCategoryCodes(product)
                        .filter(code -> code.contains("activity-"))
                        .map(code -> code.substring(code.lastIndexOf("activity-") + 9))
                        .distinct())
                .collect(Collectors.groupingBy(Function.identity(), TreeMap::new, Collectors.counting()));
        List<FilterGroupDto.FilterOptionDto> activities = activityCounts.entrySet().stream()
                .map(entry -> new FilterGroupDto.FilterOptionDto(
                        ProductMapper.title(entry.getKey()),
                        entry.getKey(),
                        entry.getValue(),
                        null,
                        null))
                .toList();

        Map<String, Long> colorCounts = colorContext.stream()
                .flatMap(product -> product.getVariants().stream()
                        .filter(ProductVariant::isSellable)
                        .map(ProductVariant::getColorName)
                        .distinct())
                .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));
        Map<String, String> colorImages = colorContext.stream()
                .flatMap(product -> product.getVariants().stream()
                        .filter(ProductVariant::isSellable))
                .collect(Collectors.toMap(
                        ProductVariant::getColorName,
                        variant -> {
                            String image = variant.getImageUrl() == null
                                    ? variant.getProduct().getImageUrl() : variant.getImageUrl();
                            return image == null ? "" : image;
                        },
                        (first, ignored) -> first
                ));
        List<FilterGroupDto.FilterOptionDto> colors = colorCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(24)
                .map(entry -> new FilterGroupDto.FilterOptionDto(
                        ProductMapper.title(entry.getKey()),
                        entry.getKey(),
                        entry.getValue(),
                        ProductMapper.colorHex(entry.getKey(), null),
                        colorImages.get(entry.getKey())
                ))
                .toList();

        Map<String, Long> sizeCounts = sizeContext.stream()
                .flatMap(product -> product.getVariants().stream()
                        .filter(ProductVariant::isSellable)
                        .map(ProductVariant::getSize)
                        .distinct())
                .collect(Collectors.groupingBy(Function.identity(), TreeMap::new, Collectors.counting()));
        List<FilterGroupDto.FilterOptionDto> sizes = sizeCounts.entrySet().stream()
                .map(entry -> new FilterGroupDto.FilterOptionDto(
                        entry.getKey(), entry.getKey(), entry.getValue(), null, null))
                .toList();

        return List.of(
                new FilterGroupDto("Category", "category", categories),
                new FilterGroupDto("Activity", "activity", activities),
                new FilterGroupDto("Color", "color", colors),
                new FilterGroupDto("Size", "size", sizes)
        );
    }

    private List<Product> filtered(
            String gender,
            List<String> category,
            List<String> activity,
            List<String> color,
            List<String> size,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean saleOnly,
            String query
    ) {
        String needle = normalize(query);
        return productRepository.findAll().stream()
                .filter(product -> isBlank(gender)
                        || "unisex".equalsIgnoreCase(product.getGender())
                        || product.getGender().equalsIgnoreCase(gender))
                .filter(product -> isBlank(category) || category.stream().anyMatch(selected ->
                        relevantCategoryCodes(product)
                                .anyMatch(code -> code.equalsIgnoreCase(selected))))
                .filter(product -> isBlank(activity) || activity.stream().anyMatch(selected ->
                        relevantCategoryCodes(product)
                                .filter(code -> code.contains("activity-"))
                                .map(code -> code.substring(code.lastIndexOf("activity-") + 9))
                                .anyMatch(code -> code.equalsIgnoreCase(selected))))
                .filter(product -> matchesVariantSelection(product, color, size))
                .filter(product -> minPrice == null
                        || pricingService.effectivePrice(product).compareTo(minPrice) >= 0)
                .filter(product -> maxPrice == null
                        || pricingService.effectivePrice(product).compareTo(maxPrice) <= 0)
                .filter(product -> !Boolean.TRUE.equals(saleOnly) || isSale(product))
                .filter(product -> needle == null
                        || product.getName().toLowerCase(Locale.ROOT).contains(needle)
                        || product.getCategoriesText().toLowerCase(Locale.ROOT).contains(needle))
                .toList();
    }

    private boolean matchesVariantSelection(Product product, List<String> colors, List<String> sizes) {
        if (isBlank(colors) && isBlank(sizes)) {
            return true;
        }
        return product.getVariants().stream()
                .filter(ProductVariant::isSellable)
                .anyMatch(variant ->
                        (isBlank(colors) || colors.stream().anyMatch(selected ->
                                variant.getColorName().equalsIgnoreCase(selected)))
                                && (isBlank(sizes) || sizes.stream().anyMatch(selected ->
                                variant.getSize().equalsIgnoreCase(selected))));
    }

    private java.util.stream.Stream<String> relevantCategoryCodes(Product product) {
        return product.getCategoryCodes().stream()
                .filter(code -> !"bags".equalsIgnoreCase(code) || isBagProduct(product))
                .filter(code -> categoryMatchesGender(product, code));
    }

    private boolean isBagProduct(Product product) {
        String name = product.getName() == null
                ? ""
                : product.getName().toLowerCase(Locale.ROOT);
        return name.contains("bag")
                || name.contains("backpack")
                || name.contains("tote")
                || name.contains("duffle")
                || name.contains("carryall")
                || name.contains("sling")
                || name.contains("wristlet")
                || name.contains("pouch");
    }

    private boolean categoryMatchesGender(Product product, String code) {
        if ("women".equalsIgnoreCase(product.getGender())) {
            return !isMenCategory(code);
        }
        if ("men".equalsIgnoreCase(product.getGender())) {
            return !isWomenCategory(code);
        }
        return !isMenCategory(code) && !isWomenCategory(code);
    }

    private boolean isMenCategory(String code) {
        return code.equals("men") || code.startsWith("men-") || code.startsWith("mens-")
                || code.endsWith("-men") || code.contains("-men-");
    }

    private boolean isWomenCategory(String code) {
        return code.equals("women") || code.startsWith("women-") || code.startsWith("womens-")
                || code.endsWith("-women") || code.contains("-women-");
    }

    private boolean isSale(Product product) {
        return product.getBadges() != null
                && product.getBadges().toLowerCase(Locale.ROOT).contains("sale");
    }

    private void sort(List<Product> products, String sort) {
        String key = sort == null ? "featured" : sort;
        Comparator<Product> comparator = switch (key) {
            case "price-asc" -> Comparator.comparing(
                    (Product product) -> pricingService.effectivePrice(product));
            case "price-desc" -> Comparator.comparing(
                    (Product product) -> pricingService.effectivePrice(product)).reversed();
            case "newest" -> Comparator.comparing(Product::getBaseProduct).reversed();
            case "name" -> Comparator.comparing(Product::getName, String.CASE_INSENSITIVE_ORDER);
            default -> Comparator
                    .comparing((Product product) -> product.getBadges() != null
                            && product.getBadges().contains("New")).reversed()
                    .thenComparing(Product::getName);
        };
        products.sort(comparator);
    }

    private String normalize(String query) {
        return query == null || query.isBlank() ? null : query.toLowerCase(Locale.ROOT).trim();
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private boolean isBlank(List<String> values) {
        return values == null || values.stream().allMatch(value -> value == null || value.isBlank());
    }
}
