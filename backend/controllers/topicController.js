const Topic = require('../models/Topic');
const Question = require('../models/Question');
const Resource = require('../models/Resource');
const ApiError = require('../utils/ApiError');

const listTopics = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.subjectId) filter.subjectId = req.query.subjectId;
    const topics = await Topic.find(filter).sort({ name: 1 }).lean();
    const topicsWithCounts = await Promise.all(
      topics.map(async (t) => {
        const questionCount = await Question.countDocuments({ topicId: t._id });
        return { ...t, questionCount };
      })
    );
    res.status(200).json({ success: true, topics: topicsWithCounts });
  } catch (err) {
    next(err);
  }
};

const getTopic = async (req, res, next) => {
  try {
    const topic = await Topic.findById(req.params.id).lean();
    if (!topic) {
      throw new ApiError(404, 'Topic not found');
    }
    const questionCount = await Question.countDocuments({ topicId: topic._id });
    res.status(200).json({
      success: true,
      topic: { ...topic, questionCount }
    });
  } catch (err) {
    next(err);
  }
};

const getTopicResources = async (req, res, next) => {
  try {
    const topic = await Topic.findById(req.params.id).lean();
    if (!topic) {
      throw new ApiError(404, 'Topic not found');
    }
    const resources = await Resource.find({ topicId: topic._id }).lean();
    res.status(200).json({ success: true, resources });
  } catch (err) {
    next(err);
  }
};

module.exports = { listTopics, getTopic, getTopicResources };