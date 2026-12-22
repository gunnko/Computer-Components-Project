package com.ecommerce.backend.service;

import com.ecommerce.backend.dto.AnswerRequest;
import com.ecommerce.backend.dto.QuestionRequest;
import com.ecommerce.backend.dto.QuestionResponse;
import com.ecommerce.backend.entity.Product;
import com.ecommerce.backend.entity.Question;
import com.ecommerce.backend.entity.User;
import com.ecommerce.backend.exception.ResourceNotFoundException;
import com.ecommerce.backend.repository.ProductRepository;
import com.ecommerce.backend.repository.QuestionRepository;
import com.ecommerce.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Transactional
    public QuestionResponse askQuestion(QuestionRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found, ID: " + request.getProductId()));
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found, ID: " + request.getUserId()));

        Question question = new Question();
        question.setProduct(product);
        question.setUser(user);
        question.setQuestionText(request.getQuestionText());
        question.setCreatedAt(LocalDateTime.now());

        Question saved = questionRepository.save(question);
        return toResponse(saved);
    }

    @Transactional
    public QuestionResponse answerQuestion(Long questionId, AnswerRequest request) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found, ID: " + questionId));

        question.setAnswerText(request.getAnswerText());
        question.setAnsweredAt(LocalDateTime.now());

        Question updated = questionRepository.save(question);
        return toResponse(updated);
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> getQuestionsByProduct(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product not found, ID: " + productId);
        }
        return questionRepository.findByProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> getUnansweredQuestions() {
        return questionRepository.findByAnswerTextIsNullOrderByCreatedAtAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> getAllQuestions() {
        return questionRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private QuestionResponse toResponse(Question question) {
        return new QuestionResponse(
                question.getId(),
                question.getProduct().getId(),
                question.getProduct().getName(),
                question.getUser().getId(),
                question.getUser().getFullName(),
                question.getQuestionText(),
                question.getAnswerText(),
                question.getCreatedAt(),
                question.getAnsweredAt()
        );
    }
}