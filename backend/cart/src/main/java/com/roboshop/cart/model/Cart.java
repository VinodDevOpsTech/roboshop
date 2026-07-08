package com.roboshop.cart.model;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class Cart implements Serializable {
    private String userId;
    private List<CartItem> items = new ArrayList<>();
    private Instant updatedAt = Instant.now();

    public BigDecimal total() {
        if (items == null)
            return BigDecimal.ZERO;
        return items.stream()
                .map(it -> {
                    BigDecimal price = it.getPrice() == null ? BigDecimal.ZERO : it.getPrice();
                    BigDecimal qty = BigDecimal.valueOf(it.getQuantity() == null ? 0 : it.getQuantity());
                    return price.multiply(qty);
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
