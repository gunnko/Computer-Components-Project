package com.ecommerce.backend.security;

import java.util.Optional;

import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import com.ecommerce.backend.entity.User;
import com.ecommerce.backend.exception.ForbiddenException;
import com.ecommerce.backend.exception.UnauthorizedException;
import com.ecommerce.backend.repository.UserRepository;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AuthInterceptor implements HandlerInterceptor {

    private final FirebaseAuthService firebaseAuthService;
    private final UserRepository userRepository;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String method = request.getMethod();
        if ("OPTIONS".equalsIgnoreCase(method)) {
            return true;
        }

        String path = request.getRequestURI();
        if (path.endsWith("/") && path.length() > 1) {
            path = path.substring(0, path.length() - 1);
        }

        // Public endpoints (no login needed)
        if (isPublic(method, path)) {
            return true;
        }

        // Every other /api/** endpoint needs a valid Firebase Bearer token
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new UnauthorizedException("You need to log in to do this.");
        }

        String token = authHeader.substring(7).trim();
        FirebaseAuthService.VerifiedUser verified = firebaseAuthService.verifyToken(token);

        request.setAttribute("authFirebaseUid", verified.uid());
        request.setAttribute("authEmail", verified.email());

        Optional<User> dbUserOpt = userRepository.findByFirebaseUid(verified.uid());
        if (dbUserOpt.isPresent()) {
            User dbUser = dbUserOpt.get();
            request.setAttribute("authUserId", dbUser.getId());
            request.setAttribute("authUserRole", dbUser.getRole());
        }

        // Endpoints only admins can use
        if (isAdminOnly(method, path)) {
            if (dbUserOpt.isEmpty() || !"ADMIN".equalsIgnoreCase(dbUserOpt.get().getRole())) {
                throw new ForbiddenException("This action requires admin rights.");
            }
        }

        return true;
    }

    private boolean isPublic(String method, String path) {
        if (!"GET".equalsIgnoreCase(method)) {
            return false;
        }
        return path.equals("/api/products")
                || path.matches("^/api/products/\\d+$")
                || path.matches("^/api/questions/product/\\d+$");
    }

    private boolean isAdminOnly(String method, String path) {
        if ("POST".equalsIgnoreCase(method) && path.equals("/api/products")) {
            return true;
        }
        if ("PATCH".equalsIgnoreCase(method) && path.matches("^/api/products/\\d+/stock$")) {
            return true;
        }
        if ("DELETE".equalsIgnoreCase(method) && path.matches("^/api/products/\\d+$")) {
            return true;
        }
        if ("GET".equalsIgnoreCase(method) && (path.equals("/api/users")
                || path.equals("/api/questions")
                || path.equals("/api/questions/unanswered"))) {
            return true;
        }
        return "PATCH".equalsIgnoreCase(method) && path.matches("^/api/questions/\\d+/answer$");
    }
}