package com.roboshop.cart.controller;

import com.roboshop.cart.dto.ApiResponse;
import com.roboshop.cart.dto.CartItemRequest;
import com.roboshop.cart.model.Cart;
import com.roboshop.cart.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<Cart>> getCart(@PathVariable String userId) {
        return ResponseEntity.ok(ApiResponse.success("Cart retrieved", cartService.getCart(userId)));
    }

    @PostMapping("/{userId}/items")
    public ResponseEntity<ApiResponse<Cart>> addItem(@PathVariable String userId,
            @Valid @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Item added", cartService.addItem(userId, request)));
    }

    @PutMapping("/{userId}/items/{productId}")
    public ResponseEntity<ApiResponse<Cart>> updateItem(@PathVariable String userId,
            @PathVariable String productId,
            @RequestParam Integer quantity) {
        if (quantity == null || quantity < 1) {
            throw new IllegalArgumentException("quantity must be >= 1");
        }
        return ResponseEntity.ok(ApiResponse.success("Item updated",
                cartService.updateItem(userId, productId, quantity)));
    }

    @DeleteMapping("/{userId}/items/{productId}")
    public ResponseEntity<ApiResponse<Cart>> removeItem(@PathVariable String userId,
            @PathVariable String productId) {
        return ResponseEntity.ok(ApiResponse.success("Item removed",
                cartService.removeItem(userId, productId)));
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<ApiResponse<Cart>> clearCart(@PathVariable String userId) {
        return ResponseEntity.ok(ApiResponse.success("Cart cleared", cartService.clearCart(userId)));
    }

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<String>> health() {
        return ResponseEntity.ok(ApiResponse.success("Service is healthy", "UP"));
    }
}
