package com.ecommerce.backend.security;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.ecommerce.backend.exception.UnauthorizedException;

@Service
public class FirebaseAuthService {

    public record VerifiedUser(String uid, String email) {}

    @Value("${firebase.api-key:}")
    private String firebaseApiKey;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public VerifiedUser verifyToken(String idToken) {
        if (firebaseApiKey == null || firebaseApiKey.isBlank()
                || firebaseApiKey.startsWith("BURAYA_")) {
            throw new UnauthorizedException("Firebase API key is missing from application.properties.");
        }

        if (idToken == null || idToken.isBlank()
                || idToken.contains("\"") || idToken.contains("\\") || idToken.contains(" ")) {
            throw new UnauthorizedException("Invalid session token.");
        }

        String url = "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + firebaseApiKey;
        String jsonBody = "{\"idToken\":\"" + idToken + "\"}";

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .timeout(Duration.ofSeconds(10))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new UnauthorizedException("Invalid or expired session token.");
            }

            String body = response.body();
            int usersIndex = body.indexOf("\"users\"");
            String usersSection = usersIndex >= 0 ? body.substring(usersIndex) : body;

            String uid = extractJsonField(usersSection, "localId");
            String email = extractJsonField(usersSection, "email");

            if (uid == null || uid.isBlank()) {
                throw new UnauthorizedException("Could not read user info from the token.");
            }

            return new VerifiedUser(uid, email);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new UnauthorizedException("Firebase verification was interrupted.");
        } catch (IOException e) {
            throw new UnauthorizedException("Could not reach the Firebase verification service.");
        }
    }

    private String extractJsonField(String json, String fieldName) {
        Pattern pattern = Pattern.compile("\"" + Pattern.quote(fieldName) + "\"\\s*:\\s*\"([^\"]+)\"");
        Matcher matcher = pattern.matcher(json);
        return matcher.find() ? matcher.group(1) : null;
    }
}