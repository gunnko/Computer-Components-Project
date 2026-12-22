package com.ecommerce.backend.service;
import java.util.List;

import org.springframework.stereotype.Service;

import com.ecommerce.backend.dto.ProductRequest;
import com.ecommerce.backend.dto.ProductResponse;
import com.ecommerce.backend.entity.Product;
import com.ecommerce.backend.exception.BadRequestException;
import com.ecommerce.backend.exception.ResourceNotFoundException;
import com.ecommerce.backend.repository.ProductRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor // generates a constructor for final fields (dependency injection)
public class ProductService {

    private final ProductRepository productRepository;

    // List all products
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get one product by ID
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
               .orElseThrow(() -> new ResourceNotFoundException("Product not found, ID: " + id));
        return toResponse(product);
    }

    // Add a new product (admin panel)
    public ProductResponse createProduct(ProductRequest request) {
        Product product = new Product();
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setStock(request.getStock());
        product.setCategory(request.getCategory());
        product.setImageUrl(request.getImageUrl());

        Product saved = productRepository.save(product);
        return toResponse(saved);
    }

    // Update the stock quantity (admin panel stock tab)
    public ProductResponse updateStock(Long id, Integer newStock) {
        if (newStock == null || newStock < 0) {
    throw new BadRequestException("Stock cannot be negative");
}
Product product = productRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Product not found, ID: " + id));
        product.setStock(newStock);
        Product updated = productRepository.save(product);
        return toResponse(updated);
    }

    // Helper that converts the entity into a response DTO
    private ProductResponse toResponse(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getStock(),
                product.getCategory(),
                product.getImageUrl()
        );
    }
    
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found, ID: " + id);
        }
        productRepository.deleteById(id);
    }
}