const ApiError = require('../utils/ApiError');
const {
  getDashboardAnalytics,
  getLearningGaps,
  getProgressAnalytics,
  getTopicProgress,
  buildTopicPerformance
} = require('../services/analyticsService');

const dashboard = async (req, res, next) => {
  try {
    const data = await getDashboardAnalytics(req.user._id);
    res.status(200).json({ success: true, dashboard: data });
  } catch (err) {
    next(err);
  }
};

const topicPerformance = async (req, res, next) => {
  try {
    const data = await buildTopicPerformance(req.user._id);
    res.status(200).json({ success: true, topicPerformance: data });
  } catch (err) {
    next(err);
  }
};

const learningGaps = async (req, res, next) => {
  try {
    const data = await getLearningGaps(req.user._id);
    res.status(200).json({ success: true, gaps: data });
  } catch (err) {
    next(err);
  }
};

const progress = async (req, res, next) => {
  try {
    const data = await getProgressAnalytics(req.user._id);
    res.status(200).json({ success: true, progress: data });
  } catch (err) {
    next(err);
  }
};

const topicProgressById = async (req, res, next) => {
  try {
    const data = await getTopicProgress(req.user._id, req.params.topicId);
    res.status(200).json({ success: true, topicProgress: data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  dashboard,
  topicPerformance,
  learningGaps,
  progress,
  topicProgressById
};