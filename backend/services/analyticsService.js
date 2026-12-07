const mongoose = require('mongoose');
const QuizAttempt = require('../models/QuizAttempt');
const Topic = require('../models/Topic');
const Subject = require('../models/Subject');
const AppSettings = require('../models/AppSettings');
const {
  calculateOverallAverage,
  classifyTopicSync,
  compareQuizAttempts
} = require('./scoringService');

const getLatestAttemptPerTopic = (attempts) => {
  const map = new Map();
  for (const attempt of attempts) {
    const key = attempt.topicId.toString();
    const existing = map.get(key);
    if (!existing || new Date(attempt.attemptedAt) > new Date(existing.attemptedAt)) {
      map.set(key, attempt);
    }
  }
  return map;
};

const getAttemptsForUser = async (userId) => {
  return QuizAttempt.find({ userId }).sort({ attemptedAt: 1 }).lean();
};

const buildTopicPerformance = async (userId) => {
  const settings = await AppSettings.getSettings();
  const topics = await Topic.find().sort({ name: 1 }).lean();
  const attempts = await getAttemptsForUser(userId);
  const latestMap = getLatestAttemptPerTopic(attempts);

  return topics.map((topic) => {
    const latest = latestMap.get(topic._id.toString());
    if (!latest) {
      return {
        topicId: topic._id,
        topicName: topic.name,
        difficulty: topic.difficulty,
        score: null,
        classification: 'Not Attempted',
        attempts: 0,
        lastAttemptedAt: null
      };
    }
    return {
      topicId: topic._id,
      topicName: topic.name,
      difficulty: topic.difficulty,
      score: latest.score,
      classification: classifyTopicSync(latest.score, settings),
      attempts: attempts.filter((a) => a.topicId.toString() === topic._id.toString()).length,
      lastAttemptedAt: latest.attemptedAt
    };
  });
};

const identifyWeakTopics = (topicPerformance) =>
  topicPerformance
    .filter((t) => t.classification === 'Weak')
    .sort((a, b) => a.score - b.score);

const identifyAverageTopics = (topicPerformance) =>
  topicPerformance
    .filter((t) => t.classification === 'Average')
    .sort((a, b) => a.score - b.score);

const identifyStrongTopics = (topicPerformance) =>
  topicPerformance
    .filter((t) => t.classification === 'Strong')
    .sort((a, b) => b.score - a.score);

const calculateOverallAverageForUser = async (userId) => {
  const attempts = await getAttemptsForUser(userId);
  return calculateOverallAverage(attempts);
};

const analyzeStudentPerformance = async (userId) => {
  const topicPerformance = await buildTopicPerformance(userId);
  const attempts = await getAttemptsForUser(userId);
  const overallAverage = calculateOverallAverage(attempts);
  const attemptedTopics = topicPerformance.filter((t) => t.score !== null);
  const weakTopics = identifyWeakTopics(topicPerformance);
  const averageTopics = identifyAverageTopics(topicPerformance);
  const strongTopics = identifyStrongTopics(topicPerformance);

  return {
    overallAverage,
    totalAttempts: attempts.length,
    topicsAttempted: attemptedTopics.length,
    topicsTotal: topicPerformance.length,
    topicPerformance,
    weakTopics,
    averageTopics,
    strongTopics
  };
};

const getTopicProgress = async (userId, topicId) => {
  const attempts = await QuizAttempt.find({ userId, topicId })
    .sort({ attemptedAt: 1 })
    .lean();
  if (attempts.length === 0) {
    return { topicId, attempts: [], improvement: null };
  }
  const first = attempts[0];
  const last = attempts[attempts.length - 1];
  const comparison = compareQuizAttempts(first, last);
  return {
    topicId,
    attempts: attempts.map((a) => ({
      attemptId: a._id,
      score: a.score,
      correctAnswers: a.correctAnswers,
      totalQuestions: a.totalQuestions,
      classification: a.classification,
      attemptedAt: a.attemptedAt
    })),
    improvement: comparison
  };
};

const getLearningGaps = async (userId) => {
  const topicPerformance = await buildTopicPerformance(userId);
  const weakTopics = identifyWeakTopics(topicPerformance);
  const averageTopics = identifyAverageTopics(topicPerformance);
  const strongTopics = identifyStrongTopics(topicPerformance);
  const notAttempted = topicPerformance.filter((t) => t.classification === 'Not Attempted');

  const revisionOrder = [...weakTopics, ...averageTopics].map((t, i) => ({
    priority: i + 1,
    topicId: t.topicId,
    topicName: t.topicName,
    score: t.score,
    classification: t.classification
  }));

  return {
    message:
      'Your overall score does not tell the complete story. LearnBridge identifies exactly where you need improvement.',
    topicPerformance,
    weakTopics,
    averageTopics,
    strongTopics,
    notAttempted,
    revisionOrder
  };
};

const getDashboardAnalytics = async (userId) => {
  const attempts = await getAttemptsForUser(userId);
  const topicPerformance = await buildTopicPerformance(userId);
  const overallAverage = calculateOverallAverage(attempts);
  const recentAttempts = [...attempts]
    .sort((a, b) => new Date(b.attemptedAt) - new Date(a.attemptedAt))
    .slice(0, 5);

  const topicsWithNames = await Topic.find().lean();
  const topicNameMap = new Map(topicsWithNames.map((t) => [t._id.toString(), t.name]));

  const strongCount = topicPerformance.filter((t) => t.classification === 'Strong').length;
  const averageCount = topicPerformance.filter((t) => t.classification === 'Average').length;
  const weakCount = topicPerformance.filter((t) => t.classification === 'Weak').length;
  const notAttemptedCount = topicPerformance.filter(
    (t) => t.classification === 'Not Attempted'
  ).length;

  return {
    totalQuizzesAttempted: attempts.length,
    overallAverage,
    strongCount,
    averageCount,
    weakCount,
    notAttemptedCount,
    topicPerformance,
    recentAttempts: recentAttempts.map((a) => ({
      attemptId: a._id,
      topicId: a.topicId,
      topicName: topicNameMap.get(a.topicId.toString()) || 'Unknown',
      score: a.score,
      classification: a.classification,
      correctAnswers: a.correctAnswers,
      totalQuestions: a.totalQuestions,
      attemptedAt: a.attemptedAt
    }))
  };
};

const getProgressAnalytics = async (userId) => {
  const attempts = await getAttemptsForUser(userId);
  const topicPerformance = await buildTopicPerformance(userId);
  const topics = await Topic.find().lean();
  const topicNameMap = new Map(topics.map((t) => [t._id.toString(), t.name]));

  const overall = attempts.map((a) => ({
    attemptId: a._id,
    score: a.score,
    attemptedAt: a.attemptedAt,
    topicName: topicNameMap.get(a.topicId.toString()) || 'Unknown'
  }));

  const byTopic = {};
  for (const attempt of attempts) {
    const name = topicNameMap.get(attempt.topicId.toString()) || 'Unknown';
    if (!byTopic[name]) byTopic[name] = [];
    byTopic[name].push({
      score: attempt.score,
      attemptedAt: attempt.attemptedAt,
      attemptId: attempt._id
    });
  }

  return {
    overallTrend: overall,
    topicTrends: byTopic,
    topicPerformance,
    distribution: {
      strong: topicPerformance.filter((t) => t.classification === 'Strong').length,
      average: topicPerformance.filter((t) => t.classification === 'Average').length,
      weak: topicPerformance.filter((t) => t.classification === 'Weak').length,
      notAttempted: topicPerformance.filter((t) => t.classification === 'Not Attempted').length
    }
  };
};

module.exports = {
  analyzeStudentPerformance,
  identifyWeakTopics,
  identifyAverageTopics,
  identifyStrongTopics,
  calculateOverallAverageForUser,
  getTopicProgress,
  getLearningGaps,
  getDashboardAnalytics,
  getProgressAnalytics,
  buildTopicPerformance
};