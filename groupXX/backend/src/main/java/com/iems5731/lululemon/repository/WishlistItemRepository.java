package com.iems5731.lululemon.repository;

import com.iems5731.lululemon.model.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {

    List<WishlistItem> findByMemberIdOrderByCreatedAtDesc(Long memberId);

    Optional<WishlistItem> findByMemberIdAndProductBaseProduct(Long memberId, String productId);
}
