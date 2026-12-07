const AppSettings = require('../models/AppSettings');

const classifyByThresholds = (score, weakThreshold, averageThreshold) => {
  if (score === null || score === undefined) return 'Not Attempted';
  if (score < weakThreshold) return 'Weak';
  if (score <= averageThreshold) return 'Average';
  return 'Strong';
};

const calculateTopicScore = (correctAnswers, totalQuestions) => {
  if (!totalQuestions || totalQuestions <= 0) return null;
  return Math.round((correctAnswers / totalQuestions) * 100);
};

const classifyTopic = async (score) => {
  const settings = await AppSettings.getSettings();
  return classifyByThresholds(score, settings.weakThreshold, settings.averageThreshold);
};

const classifyTopicSync = (score, settings) =>
  classifyByThresholds(score, settings.weakThreshold, settings.averageThreshold);

const calculateOverallAverage = (attempts) => {
  if (!Array.isArray(attempts) || attempts.length === 0) return null;
  const totalQuestions = attempts.reduce((sum, a) => sum + (a.totalQuestions || 0), 0);
  const totalCorrect = attempts.reduce((sum, a) => sum + (a.correctAnswers || 0), 0);
  if (totalQuestions === 0) return null;
  return Math.round((totalCorrect / totalQuestions) * 100);
};

const compareQuizAttempts = (previousAttempt, currentAttempt) => {
  if (!currentAttempt) {
    return {
      previousScore: null,
      currentScore: null,
      delta: null,
      direction: 'first-attempt'
    };
  }
  if (!previousAttempt) {
    return {
      previousScore: null,
      currentScore: currentAttempt.score,
      delta: null,
      direction: 'first-attempt'
    };
  }
  const delta = currentAttempt.score - previousAttempt.score;
  let direction = 'same';
  if (delta > 0) direction = 'improved';
  else if (delta < 0) direction = 'declined';
  return {
    previousScore: previousAttempt.score,
    currentScore: currentAttempt.score,
    delta,
    direction
  };
};

module.exports = {
  calculateTopicScore,
  classifyTopic,
  classifyTopicSync,
  calculateOverallAverage,
  compareQuizAttempts
};