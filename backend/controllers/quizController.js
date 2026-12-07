const mongoose = require('mongoose');
const Topic = require('../models/Topic');
const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');
const AppSettings = require('../models/AppSettings');
const ApiError = require('../utils/ApiError');
const {
  calculateTopicScore,
  classifyTopicSync,
  compareQuizAttempts
} = require('../services/scoringService');

const getQuizForTopic = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(topicId)) {
      throw new ApiError(400, 'Invalid topic id');
    }

    const topic = await Topic.findById(topicId).lean();
    if (!topic) {
      throw new ApiError(404, 'Topic not found');
    }

    const questions = await Question.find({ topicId }).lean();
    if (questions.length === 0) {
      throw new ApiError(404, 'No questions available for this topic yet');
    }

    const safeQuestions = questions.map((q) => ({
      _id: q._id,
      questionText: q.questionText,
      options: q.options,
      difficulty: q.difficulty
    }));

    res.status(200).json({
      success: true,
      topic: {
        _id: topic._id,
        name: topic.name,
        description: topic.description,
        difficulty: topic.difficulty
      },
      questions: safeQuestions
    });
  } catch (err) {
    next(err);
  }
};

const submitQuiz = async (req, res, next) => {
  try {
    const { topicId, answers } = req.body;

    if (!mongoose.Types.ObjectId.isValid(topicId)) {
      throw new ApiError(400, 'Invalid topic id');
    }
    if (!Array.isArray(answers) || answers.length === 0) {
      throw new ApiError(400, 'Answers array is required');
    }

    const topic = await Topic.findById(topicId).lean();
    if (!topic) {
      throw new ApiError(404, 'Topic not found');
    }

    const questionIds = answers
      .map((a) => a.questionId)
      .filter((id) => mongoose.Types.ObjectId.isValid(id));
    const questions = await Question.find({ _id: { $in: questionIds }, topicId }).lean();

    if (questions.length === 0) {
      throw new ApiError(400, 'No valid questions submitted for this topic');
    }

    const questionMap = new Map(questions.map((q) => [q._id.toString(), q]));
    const answerMap = new Map(
      answers.map((a) => [String(a.questionId), a.selectedOption])
    );

    let correctAnswers = 0;
    let incorrectAnswers = 0;
    let unanswered = 0;

    const evaluatedAnswers = questions.map((q) => {
      const rawSelected = answerMap.get(q._id.toString());
      const selectedOption =
        rawSelected === undefined ||
        rawSelected === null ||
        rawSelected === '' ||
        Number.isNaN(Number(rawSelected))
          ? null
          : Number(rawSelected);

      let isCorrect = false;
      if (selectedOption === null) {
        unanswered += 1;
      } else if (selectedOption === q.correctAnswer) {
        isCorrect = true;
        correctAnswers += 1;
      } else {
        incorrectAnswers += 1;
      }

      return {
        questionId: q._id,
        selectedOption,
        correctOption: q.correctAnswer,
        isCorrect
      };
    });

    const totalQuestions = questions.length;
    const score = calculateTopicScore(correctAnswers, totalQuestions);
    const settings = await AppSettings.getSettings();
    const classification = classifyTopicSync(score, settings);

    const attempt = await QuizAttempt.create({
      userId: req.user._id,
      topicId,
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      unanswered,
      score,
      classification,
      answers: evaluatedAnswers,
      attemptedAt: new Date()
    });

    const previousAttempt = await QuizAttempt.findOne({
      userId: req.user._id,
      topicId,
      _id: { $ne: attempt._id },
      attemptedAt: { $lt: attempt.attemptedAt }
    })
      .sort({ attemptedAt: -1 })
      .lean();

    const comparison = compareQuizAttempts(previousAttempt, attempt);

    const explanations = questions.map((q) => ({
      questionId: q._id,
      questionText: q.questionText,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      difficulty: q.difficulty
    }));

    res.status(201).json({
      success: true,
      message: 'Quiz evaluated',
      attemptId: attempt._id,
      result: {
        topicId,
        topicName: topic.name,
        totalQuestions,
        correctAnswers,
        incorrectAnswers,
        unanswered,
        score,
        classification,
        answers: evaluatedAnswers,
        explanations,
        comparison
      }
    });
  } catch (err) {
    next(err);
  }
};

const getHistory = async (req, res, next) => {
  try {
    const attempts = await QuizAttempt.find({ userId: req.user._id })
      .sort({ attemptedAt: -1 })
      .lean();

    const topics = await Topic.find().lean();
    const topicMap = new Map(topics.map((t) => [t._id.toString(), t.name]));

    const history = attempts.map((a) => ({
      attemptId: a._id,
      topicId: a.topicId,
      topicName: topicMap.get(a.topicId.toString()) || 'Unknown',
      totalQuestions: a.totalQuestions,
      correctAnswers: a.correctAnswers,
      incorrectAnswers: a.incorrectAnswers,
      unanswered: a.unanswered,
      score: a.score,
      classification: a.classification,
      attemptedAt: a.attemptedAt
    }));

    res.status(200).json({ success: true, history });
  } catch (err) {
    next(err);
  }
};

const getAttemptResult = async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(attemptId)) {
      throw new ApiError(400, 'Invalid attempt id');
    }

    const attempt = await QuizAttempt.findById(attemptId).lean();
    if (!attempt) {
      throw new ApiError(404, 'Attempt not found');
    }
    if (attempt.userId.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'You are not allowed to view this result');
    }

    const topic = await Topic.findById(attempt.topicId).lean();
    const questionIds = attempt.answers.map((a) => a.questionId);
    const questions = await Question.find({ _id: { $in: questionIds } }).lean();
    const questionMap = new Map(questions.map((q) => [q._id.toString(), q]));

    const explanations = attempt.answers.map((a) => {
      const q = questionMap.get(a.questionId.toString());
      return {
        questionId: a.questionId,
        questionText: q ? q.questionText : 'Question no longer available',
        options: q ? q.options : [],
        correctAnswer: a.correctOption,
        selectedOption: a.selectedOption,
        isCorrect: a.isCorrect,
        explanation: q ? q.explanation : ''
      };
    });

    const previousAttempt = await QuizAttempt.findOne({
      userId: req.user._id,
      topicId: attempt.topicId,
      attemptedAt: { $lt: attempt.attemptedAt }
    })
      .sort({ attemptedAt: -1 })
      .lean();

    const comparison = compareQuizAttempts(previousAttempt, attempt);

    res.status(200).json({
      success: true,
      result: {
        attemptId: attempt._id,
        topicId: attempt.topicId,
        topicName: topic ? topic.name : 'Unknown',
        totalQuestions: attempt.totalQuestions,
        correctAnswers: attempt.correctAnswers,
        incorrectAnswers: attempt.incorrectAnswers,
        unanswered: attempt.unanswered,
        score: attempt.score,
        classification: attempt.classification,
        attemptedAt: attempt.attemptedAt,
        explanations,
        comparison
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getQuizForTopic, submitQuiz, getHistory, getAttemptResult };