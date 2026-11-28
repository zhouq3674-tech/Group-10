package com.iems5731.lululemon.repository;

import com.iems5731.lululemon.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    List<CartItem> findByCartIdOrderByCreatedAtDesc(String cartId);

    Optional<CartItem> findByCartIdAndVariantOptionCode(String cartId, String optionCode);

    void deleteByCartId(String cartId);
}
