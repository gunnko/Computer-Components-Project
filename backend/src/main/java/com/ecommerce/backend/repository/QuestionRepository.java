package com.ecommerce.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ecommerce.backend.entity.Question;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    // Questions asked about one product (for the product detail page)
    List<Question> findByProductIdOrderByCreatedAtDesc(Long productId);

    // Questions the admin has not answered yet
    List<Question> findByAnswerTextIsNullOrderByCreatedAtAsc();

    // All questions, newest first
    List<Question> findAllByOrderByCreatedAtDesc();
}