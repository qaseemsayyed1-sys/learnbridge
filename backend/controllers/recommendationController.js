const ApiError = require('../utils/ApiError');
const {
  generateRevisionRecommendations,
  getRecommendationsForTopic
} = require('../services/recommendationService');

const listRecommendations = async (req, res, next) => {
  try {
    const cards = await generateRevisionRecommendations(req.user._id);
    res.status(200).json({ success: true, recommendations: cards });
  } catch (err) {
    next(err);
  }
};

const getTopicRecommendation = async (req, res, next) => {
  try {
    const card = await getRecommendationsForTopic(req.user._id, req.params.topicId);
    if (!card) {
      throw new ApiError(404, 'Topic not found');
    }
    res.status(200).json({ success: true, recommendation: card });
  } catch (err) {
    next(err);
  }
};

module.exports = { listRecommendations, getTopicRecommendation };