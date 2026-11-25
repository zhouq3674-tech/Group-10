package com.iems5731.lululemon.service;

import com.iems5731.lululemon.api.dto.WishlistItemDto;
import com.iems5731.lululemon.model.Product;
import com.iems5731.lululemon.model.WishlistItem;
import com.iems5731.lululemon.repository.MemberRepository;
import com.iems5731.lululemon.repository.ProductRepository;
import com.iems5731.lululemon.repository.WishlistItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

@Service
public class WishlistService {

    private final WishlistItemRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final MemberRepository memberRepository;
    private final ProductMapper mapper;

    public WishlistService(WishlistItemRepository wishlistRepository, ProductRepository productRepository,
                           MemberRepository memberRepository, ProductMapper mapper) {
        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
        this.memberRepository = memberRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<WishlistItemDto> list(Long memberId) {
        return wishlistRepository.findByMemberIdOrderByCreatedAtDesc(memberId).stream()
                .map(this::toDto)
                .toList();
    }

    /** Idempotent: adding a product that is already saved returns the existing entry. */
    @Transactional
    public WishlistItemDto add(Long memberId, String productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new NoSuchElementException("Product not found: " + productId));
        WishlistItem item = wishlistRepository.findByMemberIdAndProductBaseProduct(memberId, productId)
                .orElseGet(() -> {
                    WishlistItem created = new WishlistItem();
                    created.setMember(memberRepository.getReferenceById(memberId));
                    created.setProduct(product);
                    return wishlistRepository.save(created);
                });
        return toDto(item);
    }

    /** Only removes the caller's own entry; another member's product ID simply isn't found. */
    @Transactional
    public void remove(Long memberId, String productId) {
        WishlistItem item = wishlistRepository.findByMemberIdAndProductBaseProduct(memberId, productId)
                .orElseThrow(() -> new NoSuchElementException("Product is not in your wish list: " + productId));
        wishlistRepository.delete(item);
    }

    private WishlistItemDto toDto(WishlistItem item) {
        return new WishlistItemDto(item.getProduct().getBaseProduct(), item.getCreatedAt(),
                mapper.toCard(item.getProduct()));
    }
}
