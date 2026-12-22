package com.ecommerce.backend.controller;

import com.ecommerce.backend.dto.OrderRequest;
import com.ecommerce.backend.dto.OrderResponse;
import com.ecommerce.backend.exception.ForbiddenException;
import com.ecommerce.backend.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse createOrder(
            @Valid @RequestBody OrderRequest request,
            @RequestAttribute(name = "authUserId", required = false) Long authUserId,
            @RequestAttribute(name = "authUserRole", required = false) String authUserRole) {
        if (!"ADMIN".equalsIgnoreCase(authUserRole)
                && (authUserId == null || !authUserId.equals(request.getUserId()))) {
            throw new ForbiddenException("You can only place orders as yourself.");
        }
        return orderService.createOrder(request);
    }

    @GetMapping("/user/{userId}")
    public List<OrderResponse> getOrdersByUser(
            @PathVariable Long userId,
            @RequestAttribute(name = "authUserId", required = false) Long authUserId,
            @RequestAttribute(name = "authUserRole", required = false) String authUserRole) {
        if (!"ADMIN".equalsIgnoreCase(authUserRole)
                && (authUserId == null || !authUserId.equals(userId))) {
            throw new ForbiddenException("You can only view your own order history.");
        }
        return orderService.getOrdersByUser(userId);
    }
}