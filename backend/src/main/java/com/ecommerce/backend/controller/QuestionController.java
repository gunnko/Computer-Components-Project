package com.ecommerce.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.ecommerce.backend.dto.AnswerRequest;
import com.ecommerce.backend.dto.QuestionRequest;
import com.ecommerce.backend.dto.QuestionResponse;
import com.ecommerce.backend.exception.ForbiddenException;
import com.ecommerce.backend.service.QuestionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/questions")
@RequiredArgsConstructor
public class QuestionController {

    private final QuestionService questionService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public QuestionResponse askQuestion(
            @Valid @RequestBody QuestionRequest request,
            @RequestAttribute(name = "authUserId", required = false) Long authUserId,
            @RequestAttribute(name = "authUserRole", required = false) String authUserRole) {
        if (!"ADMIN".equalsIgnoreCase(authUserRole)
                && (authUserId == null || !authUserId.equals(request.getUserId()))) {
            throw new ForbiddenException("You can only ask questions as yourself.");
        }
        return questionService.askQuestion(request);
    }

    @PatchMapping("/{id}/answer")
    public QuestionResponse answerQuestion(
            @PathVariable Long id,
            @Valid @RequestBody AnswerRequest request) {
        return questionService.answerQuestion(id, request);
    }

    @GetMapping("/product/{productId}")
    public List<QuestionResponse> getQuestionsByProduct(@PathVariable Long productId) {
        return questionService.getQuestionsByProduct(productId);
    }

    @GetMapping("/unanswered")
    public List<QuestionResponse> getUnansweredQuestions() {
        return questionService.getUnansweredQuestions();
    }

    @GetMapping
    public List<QuestionResponse> getAllQuestions() {
        return questionService.getAllQuestions();
    }
}