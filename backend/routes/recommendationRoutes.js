const express = require('express');
const {
  listRecommendations,
  getTopicRecommendation
} = require('../controllers/recommendationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', listRecommendations);
router.get('/topic/:topicId', getTopicRecommendation);

module.exports = router;