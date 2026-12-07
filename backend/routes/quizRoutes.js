const express = require('express');
const { body } = require('express-validator');
const {
  getQuizForTopic,
  submitQuiz,
  getHistory,
  getAttemptResult
} = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/history', getHistory);
router.get('/topic/:topicId', getQuizForTopic);

router.post(
  '/submit',
  [
    body('topicId').notEmpty().withMessage('topicId is required'),
    body('answers').isArray({ min: 1 }).withMessage('answers must be a non-empty array')
  ],
  validate,
  submitQuiz
);

router.get('/:attemptId/result', getAttemptResult);

module.exports = router;