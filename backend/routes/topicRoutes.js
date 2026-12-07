const express = require('express');
const {
  listTopics,
  getTopic,
  getTopicResources
} = require('../controllers/topicController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', listTopics);
router.get('/:id', getTopic);
router.get('/:id/resources', getTopicResources);

module.exports = router;