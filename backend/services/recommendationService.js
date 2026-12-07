const Resource = require('../models/Resource');
const Topic = require('../models/Topic');
const AppSettings = require('../models/AppSettings');
const {
  classifyTopicSync
} = require('./scoringService');
const {
  buildTopicPerformance
} = require('./analyticsService');

const buildRecommendationCard = (topic, classification, resources) => {
  const base = {
    topicId: topic.topicId,
    topicName: topic.topicName,
    classification,
    score: topic.score
  };

  if (classification === 'Weak') {
    return {
      ...base,
      headline: 'Immediate revision recommended',
      guidance:
        'Your score indicates a significant gap. Review the core concepts from the resources below and retake the quiz once you feel ready.',
      resources
    };
  }

  if (classification === 'Average') {
    return {
      ...base,
      headline: 'A bit more practice will help',
      guidance:
        'You are close. Review the trickier concepts and attempt additional practice questions to push into the Strong range.',
      resources
    };
  }

  if (classification === 'Strong') {
    return {
      ...base,
      headline: 'Great work',
      guidance:
        'You have a strong grasp of this topic. Occasional revision and optional advanced practice will keep it sharp.',
      resources
    };
  }

  return {
    ...base,
    headline: 'Not attempted yet',
    guidance:
      'Take the quiz for this topic to find out where you stand. LearnBridge will then generate personalised recommendations.',
    resources
  };
};

const getResourcesForTopic = async (topicId) => {
  return Resource.find({ topicId }).select('title description resourceType url').lean();
};

const generateRevisionRecommendations = async (userId) => {
  const topicPerformance = await buildTopicPerformance(userId);
  const settings = await AppSettings.getSettings();

  const cards = [];
  for (const topic of topicPerformance) {
    const classification = classifyTopicSync(topic.score, settings);
    const resources = await getResourcesForTopic(topic.topicId);
    cards.push(buildRecommendationCard(topic, classification, resources));
  }

  const priorityOrder = ['Weak', 'Average', 'Strong', 'Not Attempted'];
  cards.sort((a, b) => {
    const ai = priorityOrder.indexOf(a.classification);
    const bi = priorityOrder.indexOf(b.classification);
    if (ai !== bi) return ai - bi;
    if (a.score === null && b.score === null) return 0;
    if (a.score === null) return 1;
    if (b.score === null) return -1;
    return a.score - b.score;
  });

  return cards;
};

const getRecommendationsForTopic = async (userId, topicId) => {
  const topic = await Topic.findById(topicId).lean();
  if (!topic) return null;

  const topicPerformance = await buildTopicPerformance(userId);
  const entry = topicPerformance.find((t) => t.topicId.toString() === topicId.toString());
  if (!entry) return null;

  const settings = await AppSettings.getSettings();
  const classification = classifyTopicSync(entry.score, settings);
  const resources = await getResourcesForTopic(topicId);
  return buildRecommendationCard(entry, classification, resources);
};

module.exports = {
  generateRevisionRecommendations,
  getRecommendationsForTopic
};