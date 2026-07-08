package com.roboshop.cart.service;

import com.roboshop.cart.dto.CartItemRequest;
import com.roboshop.cart.model.Cart;
import com.roboshop.cart.model.CartItem;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Cart service backed by Redis.
 * Each cart is stored under the key "cart:{userId}".
 */
@Service
public class CartService {

    private static final String KEY_PREFIX = "cart:";
    private static final Duration TTL = Duration.ofDays(7);

    private final RedisTemplate<String, Object> redisTemplate;

    public CartService(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public Cart getCart(String userId) {
        String key = key(userId);
        Object stored = redisTemplate.opsForValue().get(key);
        if (stored instanceof Cart cart) {
            return cart;
        }
        Cart cart = Cart.builder()
                .userId(userId)
                .items(new ArrayList<>())
                .updatedAt(Instant.now())
                .build();
        save(cart);
        return cart;
    }

    public Cart addItem(String userId, CartItemRequest request) {
        Cart cart = getCart(userId);
        List<CartItem> items = cart.getItems();
        if (items == null) {
            items = new ArrayList<>();
            cart.setItems(items);
        }
        Optional<CartItem> existing = items.stream()
                .filter(it -> request.getProductId().equals(it.getProductId()))
                .findFirst();
        if (existing.isPresent()) {
            CartItem it = existing.get();
            it.setQuantity(it.getQuantity() + request.getQuantity());
            it.setPrice(request.getPrice());
            if (request.getName() != null)
                it.setName(request.getName());
        } else {
            items.add(CartItem.builder()
                    .productId(request.getProductId())
                    .name(request.getName())
                    .price(request.getPrice())
                    .quantity(request.getQuantity())
                    .build());
        }
        save(cart);
        return cart;
    }

    public Cart updateItem(String userId, String productId, Integer quantity) {
        Cart cart = getCart(userId);
        List<CartItem> items = cart.getItems();
        if (items == null)
            return cart;

        items.stream()
                .filter(it -> productId.equals(it.getProductId()))
                .findFirst()
                .ifPresent(it -> it.setQuantity(quantity));
        save(cart);
        return cart;
    }

    public Cart removeItem(String userId, String productId) {
        Cart cart = getCart(userId);
        if (cart.getItems() != null) {
            cart.getItems().removeIf(it -> productId.equals(it.getProductId()));
        }
        save(cart);
        return cart;
    }

    public Cart clearCart(String userId) {
        Cart cart = getCart(userId);
        cart.setItems(new ArrayList<>());
        save(cart);
        return cart;
    }

    private void save(Cart cart) {
        cart.setUpdatedAt(Instant.now());
        redisTemplate.opsForValue().set(key(cart.getUserId()), cart, TTL);
    }

    private String key(String userId) {
        return KEY_PREFIX + userId;
    }
}
