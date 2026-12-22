package com.ecommerce.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AnswerRequest {

    @NotBlank(message = "Answer text is required")
    @Size(max = 1000, message = "Answer can be at most 1000 characters")
    private String answerText;
}