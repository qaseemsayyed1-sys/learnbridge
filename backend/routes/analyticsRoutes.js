const express = require('express');
const {
  dashboard,
  topicPerformance,
  learningGaps,
  progress,
  topicProgressById
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/dashboard', dashboard);
router.get('/topic-performance', topicPerformance);
router.get('/learning-gaps', learningGaps);
router.get('/progress', progress);
router.get('/topic-progress/:topicId', topicProgressById);

module.exports = router;