package com.iems5731.lululemon.api;

import com.iems5731.lululemon.api.dto.ReviewDtos.CreateReviewRequest;
import com.iems5731.lululemon.api.dto.ReviewDtos.ProductReviewsDto;
import com.iems5731.lululemon.api.dto.ReviewDtos.ReviewDto;
import com.iems5731.lululemon.security.MemberPrincipal;
import com.iems5731.lululemon.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    /** Public: covered by the catch-all permitAll in SecurityConfig. */
    @GetMapping("/api/products/{productId}/reviews")
    public ProductReviewsDto list(@PathVariable String productId) {
        return reviewService.forProduct(productId);
    }

    /** Authenticated: under /api/account/**, which requires ROLE_CUSTOMER. */
    @PostMapping("/api/account/products/{productId}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewDto create(@AuthenticationPrincipal MemberPrincipal principal, @PathVariable String productId,
                            @Valid @RequestBody CreateReviewRequest request) {
        return reviewService.create(principal.id(), productId, request);
    }
}
