package com.roboshop.catalogue.service;

import com.roboshop.catalogue.dto.ProductRequest;
import com.roboshop.catalogue.exception.ProductNotFoundException;
import com.roboshop.catalogue.model.Product;
import com.roboshop.catalogue.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Service layer for product catalogue operations.
 * Encapsulates business logic and delegates persistence to the repository.
 */
@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(String id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException("Product not found with id: " + id));
    }

    public Product createProduct(ProductRequest request) {
        Product product = new Product();
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setCategory(request.getCategory());
        product.setStock(request.getStock());
        product.setImageUrl(request.getImageUrl());
        return productRepository.save(product);
    }

    public Product updateProduct(String id, ProductRequest request) {
        Product existing = getProductById(id);
        existing.setName(request.getName());
        existing.setDescription(request.getDescription());
        existing.setPrice(request.getPrice());
        existing.setCategory(request.getCategory());
        existing.setStock(request.getStock());
        existing.setImageUrl(request.getImageUrl());
        return productRepository.save(existing);
    }

    public void deleteProduct(String id) {
        Product existing = getProductById(id);
        productRepository.delete(existing);
    }
}
