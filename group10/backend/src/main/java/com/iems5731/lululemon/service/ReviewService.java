package com.iems5731.lululemon.service;

import com.iems5731.lululemon.api.dto.ReviewDtos.CreateReviewRequest;
import com.iems5731.lululemon.api.dto.ReviewDtos.ProductReviewsDto;
import com.iems5731.lululemon.api.dto.ReviewDtos.ReviewDto;
import com.iems5731.lululemon.model.Member;
import com.iems5731.lululemon.model.Product;
import com.iems5731.lululemon.model.Review;
import com.iems5731.lululemon.repository.MemberRepository;
import com.iems5731.lululemon.repository.ProductRepository;
import com.iems5731.lululemon.repository.ReviewRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final MemberRepository memberRepository;

    public ReviewService(ReviewRepository reviewRepository, ProductRepository productRepository,
                         MemberRepository memberRepository) {
        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
        this.memberRepository = memberRepository;
    }

    @Transactional(readOnly = true)
    public ProductReviewsDto forProduct(String productId) {
        if (!productRepository.existsById(productId)) {
            throw new NoSuchElementException("Product not found: " + productId);
        }
        List<ReviewDto> reviews = reviewRepository.findForProduct(productId).stream()
                .map(ReviewService::toDto).toList();
        BigDecimal average = reviews.isEmpty() ? null
                : BigDecimal.valueOf(reviews.stream().mapToInt(ReviewDto::rating).average().orElse(0))
                        .setScale(1, RoundingMode.HALF_UP);
        return new ProductReviewsDto(productId, average, reviews.size(), reviews);
    }

    @Transactional
    public ReviewDto create(Long memberId, String productId, CreateReviewRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new NoSuchElementException("Product not found: " + productId));
        if (reviewRepository.existsByMemberIdAndProductBaseProduct(memberId, productId)) {
            throw new DuplicateReviewException();
        }
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new NoSuchElementException("Member not found."));
        Review review = new Review();
        review.setMember(member);
        review.setProduct(product);
        review.setRating(request.rating());
        review.setTitle(request.title().trim());
        review.setBody(request.body().trim());
        review.setVerifiedPurchase(reviewRepository.hasConfirmedPurchase(memberId, productId));
        try {
            // saveAndFlush so the unique constraint is checked here; covers two concurrent submissions.
            return toDto(reviewRepository.saveAndFlush(review));
        } catch (DataIntegrityViolationException exception) {
            throw new DuplicateReviewException();
        }
    }

    private static ReviewDto toDto(Review review) {
        Member member = review.getMember();
        String lastInitial = member.getLastName().isEmpty() ? "" : " " + member.getLastName().charAt(0) + ".";
        return new ReviewDto(review.getId(), review.getProduct().getBaseProduct(), review.getRating(),
                review.getTitle(), review.getBody(), member.getFirstName() + lastInitial,
                review.isVerifiedPurchase(), review.getCreatedAt());
    }

    public static class DuplicateReviewException extends RuntimeException {
        public DuplicateReviewException() {
            super("You have already reviewed this product.");
        }
    }
}
