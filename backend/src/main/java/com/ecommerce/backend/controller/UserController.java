package com.ecommerce.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.ecommerce.backend.dto.UserResponse;
import com.ecommerce.backend.dto.UserSyncRequest;
import com.ecommerce.backend.exception.ForbiddenException;
import com.ecommerce.backend.service.UserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping("/sync")
    @ResponseStatus(HttpStatus.OK)
    public UserResponse syncUser(
            @Valid @RequestBody UserSyncRequest request,
            @RequestAttribute("authFirebaseUid") String authFirebaseUid,
            @RequestAttribute(name = "authEmail", required = false) String authEmail) {
        if (!authFirebaseUid.equals(request.getFirebaseUid())) {
            throw new ForbiddenException("You cannot act on behalf of another user.");
        }
        if (authEmail != null && !authEmail.isBlank()) {
            request.setEmail(authEmail);
        }
        return userService.syncUser(request);
    }

    @GetMapping("/firebase/{uid}")
    public UserResponse getByFirebaseUid(
            @PathVariable String uid,
            @RequestAttribute("authFirebaseUid") String authFirebaseUid,
            @RequestAttribute(name = "authUserRole", required = false) String authUserRole) {
        if (!"ADMIN".equalsIgnoreCase(authUserRole) && !authFirebaseUid.equals(uid)) {
            throw new ForbiddenException("You are not allowed to view this user.");
        }
        return userService.getByFirebaseUid(uid);
    }

    @GetMapping
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers();
    }
}