package com.iems5731.lululemon.api;

import com.iems5731.lululemon.api.dto.CatalogPageDto;
import com.iems5731.lululemon.api.dto.FilterGroupDto;
import com.iems5731.lululemon.api.dto.ProductCardDto;
import com.iems5731.lululemon.api.dto.ProductDetailDto;
import com.iems5731.lululemon.service.CatalogService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/products")
    public CatalogPageDto products(
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) List<String> category,
            @RequestParam(required = false) List<String> activity,
            @RequestParam(required = false) List<String> color,
            @RequestParam(required = false) List<String> size,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean sale,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "featured") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "24") int pageSize
    ) {
        return catalogService.search(
                gender, category, activity, color, size,
                minPrice, maxPrice, sale, q, sort, page, pageSize
        );
    }

    @GetMapping("/products/{id}")
    public ProductDetailDto product(@PathVariable String id) {
        return catalogService.getProduct(id);
    }

    @GetMapping("/filters")
    public List<FilterGroupDto> filters(
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) List<String> category,
            @RequestParam(required = false) List<String> activity,
            @RequestParam(required = false) List<String> color,
            @RequestParam(required = false) List<String> size,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean sale,
            @RequestParam(required = false) String q
    ) {
        return catalogService.filters(gender, category, activity, color, size,
                minPrice, maxPrice, sale, q);
    }

    @GetMapping("/search")
    public List<ProductCardDto> suggestions(
            @RequestParam String q,
            @RequestParam(defaultValue = "6") int limit
    ) {
        return catalogService.suggestions(q, limit);
    }
}
