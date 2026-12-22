import { apiFetch } from '../api/http';

export function getQuestionsByProduct(productId) {
  return apiFetch(`/api/questions/product/${productId}`);
}

export function askQuestion(payload, token) {
  return apiFetch('/api/questions', {
    method: 'POST',
    body: payload,
    token,
  });
}

export function getAllQuestions(token) {
  return apiFetch('/api/questions', {
    token,
  });
}

export function getUnansweredQuestions(token) {
  return apiFetch('/api/questions/unanswered', {
    token,
  });
}

export function answerQuestion(questionId, answerText, token) {
  return apiFetch(`/api/questions/${questionId}/answer`, {
    method: 'PATCH',
    body: { answerText },
    token,
  });
}