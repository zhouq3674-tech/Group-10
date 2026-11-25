package com.iems5731.lululemon.repository;

import com.iems5731.lululemon.model.CustomerOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, String> {

    List<CustomerOrder> findByMemberIdOrderByCreatedAtDesc(Long memberId);
}
