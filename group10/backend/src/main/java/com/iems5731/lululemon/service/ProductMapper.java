package com.iems5731.lululemon.service;

import com.iems5731.lululemon.api.dto.ProductCardDto;
import com.iems5731.lululemon.api.dto.ProductDetailDto;
import com.iems5731.lululemon.api.dto.ProductVariantDto;
import com.iems5731.lululemon.model.Product;
import com.iems5731.lululemon.model.ProductVariant;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;

@Component
public class ProductMapper {

    private final PricingService pricingService;

    private static final Map<String, String> COLOR_HEX = Map.ofEntries(
            Map.entry("black", "#111111"),
            Map.entry("white", "#f5f5f2"),
            Map.entry("light ivory", "#eee5d5"),
            Map.entry("ivory", "#eee5d5"),
            Map.entry("bone", "#d8cec0"),
            Map.entry("cream", "#eadbbd"),
            Map.entry("butter cream", "#eadbbd"),
            Map.entry("sandcastle", "#c8b391"),
            Map.entry("raw linen", "#d4c4aa"),
            Map.entry("linen", "#d4c4aa"),
            Map.entry("sheer oak", "#cbb89f"),
            Map.entry("oak", "#cbb89f"),
            Map.entry("trench", "#ad9677"),
            Map.entry("nomad", "#8f806f"),
            Map.entry("cashew", "#cbb08e"),
            Map.entry("nutmeg", "#946a4c"),
            Map.entry("mojave tan", "#b49372"),
            Map.entry("tan", "#c0a583"),
            Map.entry("true navy", "#172b4d"),
            Map.entry("navy", "#172b4d"),
            Map.entry("nightfall", "#22304b"),
            Map.entry("obsidian", "#202126"),
            Map.entry("graphite", "#4f5355"),
            Map.entry("slate", "#7a8188"),
            Map.entry("denim", "#6f8fab"),
            Map.entry("washed denim", "#6f8fab"),
            Map.entry("indigo", "#354874"),
            Map.entry("cobalt", "#305ba6"),
            Map.entry("rainforest green", "#2f4434"),
            Map.entry("forest green", "#2f4434"),
            Map.entry("dark forest", "#263d32"),
            Map.entry("blackened pine", "#243a31"),
            Map.entry("dark olive", "#48513b"),
            Map.entry("olive", "#556044"),
            Map.entry("sequoia", "#72523b"),
            Map.entry("bay leaf", "#6f7c4e"),
            Map.entry("palm deco", "#798858"),
            Map.entry("lemongrass", "#c5cf6c"),
            Map.entry("sage", "#9ca08e"),
            Map.entry("green", "#547a57"),
            Map.entry("pool party", "#6ec8c7"),
            Map.entry("poolside multi", "#4b88ad"),
            Map.entry("sea water", "#83b5b4"),
            Map.entry("ocean air", "#b8d8dc"),
            Map.entry("teal", "#2f7374"),
            Map.entry("grape", "#765887"),
            Map.entry("nightmoth", "#4f425d"),
            Map.entry("plum", "#56385f"),
            Map.entry("raspberry", "#a34464"),
            Map.entry("passionate", "#b63c5e"),
            Map.entry("berry", "#8d5165"),
            Map.entry("mink berry", "#8c5967"),
            Map.entry("pink", "#e6a6b6"),
            Map.entry("magenta", "#c13d73"),
            Map.entry("rose gold", "#c58582"),
            Map.entry("rose", "#c9858e"),
            Map.entry("peach", "#dfad99"),
            Map.entry("strawberry milkshake", "#d89ba1"),
            Map.entry("red", "#bb2f3c"),
            Map.entry("dark red", "#762733"),
            Map.entry("garnet", "#762f42"),
            Map.entry("grey", "#8b8c89"),
            Map.entry("gray", "#8b8c89"),
            Map.entry("heather grey", "#9c9c99"),
            Map.entry("silver", "#c8c8c5"),
            Map.entry("vapor", "#c9ccd0"),
            Map.entry("light vapor", "#d7d8dc"),
            Map.entry("stone", "#9c968e"),
            Map.entry("riverstone", "#8b8f8a"),
            Map.entry("rockwood", "#7d766b"),
            Map.entry("artifact", "#8d877e"),
            Map.entry("dilute wash rover", "#7a8a81"),
            Map.entry("blue", "#496f89"),
            Map.entry("brown", "#745a48"),
            Map.entry("espresso", "#49372f"),
            Map.entry("lava cake", "#6c3c3b"),
            Map.entry("french press burnt caramel", "#5a3d2f"),
            Map.entry("burnt caramel", "#8b5e42"),
            Map.entry("allspice", "#a56e54"),
            Map.entry("rust", "#a5523d"),
            Map.entry("clay", "#a86550"),
            Map.entry("beige", "#cdbba0"),
            Map.entry("lavender", "#b3a4cf"),
            Map.entry("lilac", "#c6b5e0"),
            Map.entry("purple", "#71638e"),
            Map.entry("yellow", "#e7cc6d"),
            Map.entry("daisy glow", "#e7d568"),
            Map.entry("hot heat", "#d13d4f"),
            Map.entry("gold", "#c5a35a"),
            Map.entry("orange", "#c97042")
    );

    private static final String UNKNOWN_SWATCH =
            "repeating-linear-gradient(135deg, #dedbd5 0 4px, #aaa69e 4px 8px)";

    public ProductMapper(PricingService pricingService) {
        this.pricingService = pricingService;
    }

    public ProductCardDto toCard(Product product) {
        List<ProductCardDto.ColorDto> colors = product.getVariants().stream()
                .collect(LinkedHashMap<String, ProductCardDto.ColorDto>::new,
                        (map, variant) -> map.putIfAbsent(
                                variant.getColorName(),
                                new ProductCardDto.ColorDto(
                                        title(variant.getColorName()),
                                        variant.getColorValue(),
                                        colorHex(variant.getColorName(), variant.getColorValue()),
                                        variant.getImageUrl(),
                                        variant.getAlternateImageUrl()
                                )
                        ),
                        Map::putAll)
                .values()
                .stream()
                .toList();

        return new ProductCardDto(
                product.getBaseProduct(),
                product.getName(),
                product.getUrlName(),
                pricingService.effectivePrice(product),
                pricingService.compareAtPrice(product),
                pricingService.discountPercent(product),
                product.getCurrency(),
                product.getBadges(),
                product.getGender(),
                product.getPrimaryCategory(),
                product.getImageUrl(),
                product.getAlternateImageUrl(),
                colors
        );
    }

    public ProductDetailDto toDetail(Product product, List<Product> related) {
        List<ProductVariantDto> variants = product.getVariants().stream()
                .sorted(Comparator.comparing(ProductVariant::getColorName)
                        .thenComparing(ProductVariant::getSize, sizeComparator()))
                .map(this::toVariant)
                .toList();
        List<String> sizes = product.getVariants().stream()
                .map(ProductVariant::getSize)
                .distinct()
                .sorted(sizeComparator())
                .toList();
        List<String> images = Stream.of(product.getImageUrl(), product.getAlternateImageUrl())
                .filter(url -> url != null && !url.isBlank())
                .distinct()
                .toList();

        return new ProductDetailDto(
                product.getBaseProduct(),
                product.getName(),
                product.getUrlName(),
                pricingService.effectivePrice(product),
                pricingService.compareAtPrice(product),
                pricingService.discountPercent(product),
                product.getCurrency(),
                product.getBadges(),
                product.getGender(),
                product.getPrimaryCategory(),
                product.getDescription(),
                images,
                sizes,
                variants,
                related.stream().map(this::toCard).toList()
        );
    }

    public ProductVariantDto toVariant(ProductVariant variant) {
        return new ProductVariantDto(
                variant.getOptionCode(),
                title(variant.getColorName()),
                variant.getColorValue(),
                colorHex(variant.getColorName(), variant.getColorValue()),
                variant.getSize(),
                variant.getStockStatus(),
                variant.isSellable(),
                pricingService.effectivePrice(variant),
                pricingService.compareAtPrice(variant),
                pricingService.discountPercent(variant.getProduct()),
                variant.getStockQuantity(),
                variant.getImageUrl(),
                variant.getAlternateImageUrl()
        );
    }

    public static String colorHex(String colorName, String colorValue) {
        String candidate = (colorName == null ? "" : colorName).toLowerCase(Locale.ROOT);
        List<ColorMatch> matches = new ArrayList<>();
        for (Map.Entry<String, String> entry : COLOR_HEX.entrySet()) {
            Matcher matcher = Pattern.compile("(?<![a-z])"
                            + Pattern.quote(entry.getKey()) + "(?![a-z])")
                    .matcher(candidate);
            while (matcher.find()) {
                matches.add(new ColorMatch(matcher.start(), matcher.end(), entry.getValue()));
            }
        }
        List<ColorMatch> nonOverlapping = new ArrayList<>();
        matches.stream()
                .sorted(Comparator.comparingInt(ColorMatch::start)
                        .thenComparing(Comparator.comparingInt(ColorMatch::length).reversed()))
                .forEach(match -> {
                    boolean overlaps = nonOverlapping.stream().anyMatch(existing ->
                            match.start() < existing.end() && existing.start() < match.end());
                    if (!overlaps) {
                        nonOverlapping.add(match);
                    }
                });
        List<String> swatches = nonOverlapping.stream()
                .sorted(Comparator.comparingInt(ColorMatch::start))
                .map(ColorMatch::hex)
                .distinct()
                .limit(4)
                .toList();
        if (swatches.isEmpty()) {
            return UNKNOWN_SWATCH;
        }
        if (swatches.size() == 1) {
            return swatches.get(0);
        }
        int step = 100 / swatches.size();
        StringBuilder gradient = new StringBuilder("linear-gradient(135deg");
        for (int index = 0; index < swatches.size(); index++) {
            int start = index * step;
            int end = index == swatches.size() - 1 ? 100 : (index + 1) * step;
            gradient.append(", ")
                    .append(swatches.get(index))
                    .append(' ')
                    .append(start)
                    .append("% ")
                    .append(end)
                    .append('%');
        }
        return gradient.append(')').toString();
    }

    private record ColorMatch(int start, int end, String hex) {
        private int length() {
            return end - start;
        }
    }

    public static String title(String value) {
        if (value == null || value.isBlank()) {
            return "Default";
        }
        StringBuilder result = new StringBuilder();
        for (String word : value.toLowerCase(Locale.ROOT).split("\\s+")) {
            if (!result.isEmpty()) {
                result.append(' ');
            }
            if (!word.isBlank()) {
                result.append(Character.toUpperCase(word.charAt(0))).append(word.substring(1));
            }
        }
        return result.toString();
    }

    private Comparator<String> sizeComparator() {
        List<String> order = List.of(
                "XXXS", "XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL",
                "0", "2", "4", "6", "8", "10", "11", "12", "14", "16", "18", "20",
                "28", "30", "32", "34", "36", "38", "40", "42", "44", "46"
        );
        return Comparator.comparingInt((String size) -> {
            int index = order.indexOf(size == null ? "" : size.toUpperCase(Locale.ROOT));
            return index < 0 ? 10_000 : index;
        }).thenComparing(size -> size == null ? "" : size);
    }
}
