package com.iems5731.lululemon.repository;

import com.iems5731.lululemon.model.DeliveryAddress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DeliveryAddressRepository extends JpaRepository<DeliveryAddress, Long> {

    /** Default first, then newest first. */
    List<DeliveryAddress> findByMemberIdOrderByDefaultAddressDescCreatedAtDescIdDesc(Long memberId);

    Optional<DeliveryAddress> findByIdAndMemberId(Long id, Long memberId);

    long countByMemberId(Long memberId);
}
