package com.iems5731.lululemon.repository;

import com.iems5731.lululemon.model.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, String> {

    /**
     * Atomically reserves stock: the row is locked by the UPDATE until the transaction ends, and the
     * WHERE clause guarantees stock never goes negative. Returns 1 on success, 0 if stock is insufficient.
     */
    @Modifying(flushAutomatically = true)
    @Query("update ProductVariant v set v.stockQuantity = v.stockQuantity - :quantity "
            + "where v.optionCode = :id and v.stockQuantity >= :quantity")
    int decrementStock(@Param("id") String optionCode, @Param("quantity") int quantity);

    /** Reads the current value from the database, bypassing any stale entity in the persistence context. */
    @Query("select coalesce(v.stockQuantity, 0) from ProductVariant v where v.optionCode = :id")
    int currentStock(@Param("id") String optionCode);

    @Modifying
    @Query("update ProductVariant v set v.stockQuantity = :quantity "
            + "where v.stockQuantity is null and v.sellable = true and v.stockStatus = :status")
    int fillMissingStock(@Param("status") String stockStatus, @Param("quantity") int quantity);

    @Modifying
    @Query("update ProductVariant v set v.stockQuantity = 0 where v.stockQuantity is null")
    int zeroRemainingMissingStock();
}
