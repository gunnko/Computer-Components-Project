package com.ecommerce.backend.dto;

import java.time.LocalDateTime;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class QuestionResponse {
    private Long id;
    private Long productId;
    private String productName;
    private Long userId;
    private String userFullName;
    private String questionText;
    private String answerText;
    private LocalDateTime createdAt;
    private LocalDateTime answeredAt;

    public QuestionResponse(Long id, Long productId, String productName, Long userId,
                            String userFullName, String questionText, String answerText,
                            LocalDateTime createdAt, LocalDateTime answeredAt) {
        this.id = id;
        this.productId = productId;
        this.productName = productName;
        this.userId = userId;
        this.userFullName = userFullName;
        this.questionText = questionText;
        this.answerText = answerText;
        this.createdAt = createdAt;
        this.answeredAt = answeredAt;
    }
}