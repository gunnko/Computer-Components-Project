package com.ecommerce.backend.service;

import com.ecommerce.backend.dto.UserResponse;
import com.ecommerce.backend.dto.UserSyncRequest;
import com.ecommerce.backend.entity.User;
import com.ecommerce.backend.exception.ResourceNotFoundException;
import com.ecommerce.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    // Match the user who logged in with Firebase to a row in the database
    public UserResponse syncUser(UserSyncRequest request) {
        User user = userRepository.findByFirebaseUid(request.getFirebaseUid())
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setFirebaseUid(request.getFirebaseUid());
                    newUser.setEmail(request.getEmail());
                    newUser.setFullName(request.getFullName());
                    newUser.setRole("USER");
                    newUser.setCreatedAt(LocalDateTime.now());
                    return userRepository.save(newUser);
                });
        return toResponse(user);
    }

    public UserResponse getByFirebaseUid(String firebaseUid) {
        User user = userRepository.findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + firebaseUid));
        return toResponse(user);
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFirebaseUid(),
                user.getEmail(),
                user.getFullName(),
                user.getRole(),
                user.getCreatedAt()
        );
    }
}