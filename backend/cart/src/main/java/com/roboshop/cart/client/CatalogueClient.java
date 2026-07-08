package com.roboshop.cart.client;

import com.roboshop.cart.dto.CartItemRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

/**
 * Lightweight REST client for talking to the catalogue service.
 * Used to enrich cart items with product data when needed.
 */
@Component
public class CatalogueClient {

    private final RestTemplate restTemplate;
    private final String baseUrl;

    public CatalogueClient(RestTemplate restTemplate,
            @Value("${catalogue.base-url:http://catalogue:8080}") String baseUrl) {
        this.restTemplate = restTemplate;
        this.baseUrl = baseUrl;
    }

    public ProductDto getProduct(String productId) {
        return restTemplate.getForObject(baseUrl + "/products/" + productId, ProductDto.class);
    }

    public record ProductDto(String id, String name, String description,
            java.math.BigDecimal price, String category,
            Integer stock, String imageUrl) {
    }
}
