const express = require('express');
const router = express.Router();
const { getQuestions, addQuestion, updateQuestion, deleteQuestion, submitQuiz } = require('../controller/quizController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/materials/:materialId/questions', authenticate, getQuestions);
router.post('/materials/:materialId/questions', authenticate, authorize('instructor', 'admin'), addQuestion);
router.post('/materials/:materialId/quiz/submit', authenticate, submitQuiz);
router.put('/questions/:id', authenticate, authorize('instructor', 'admin'), updateQuestion);
router.delete('/questions/:id', authenticate, authorize('instructor', 'admin'), deleteQuestion);

module.exports = router;
