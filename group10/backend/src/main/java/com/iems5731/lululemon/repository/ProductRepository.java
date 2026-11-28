package com.iems5731.lululemon.repository;

import com.iems5731.lululemon.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, String> {
}
