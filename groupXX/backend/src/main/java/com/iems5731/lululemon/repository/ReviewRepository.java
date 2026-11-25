package com.iems5731.lululemon.repository;

import com.iems5731.lululemon.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    /** Fetches the member too, since the response shows the reviewer's display name. */
    @Query("select r from Review r join fetch r.member where r.product.baseProduct = :productId "
            + "order by r.createdAt desc, r.id desc")
    List<Review> findForProduct(@Param("productId") String productId);

    boolean existsByMemberIdAndProductBaseProduct(Long memberId, String productId);

    /**
     * True if the member has a CONFIRMED order with a line for any variant of the product. Order lines
     * store the variant option code, so the product is resolved through ProductVariant.
     */
    @Query("select count(l) from OrderLine l, ProductVariant v "
            + "where l.optionCode = v.optionCode and v.product.baseProduct = :productId "
            + "and l.order.member.id = :memberId and l.order.status = 'CONFIRMED'")
    long countConfirmedPurchaseLines(@Param("memberId") Long memberId, @Param("productId") String productId);

    default boolean hasConfirmedPurchase(Long memberId, String productId) {
        return countConfirmedPurchaseLines(memberId, productId) > 0;
    }
}
