const mongoose = require('mongoose');
const User = require('../models/User');
const Subject = require('../models/Subject');
const Topic = require('../models/Topic');
const Question = require('../models/Question');
const Resource = require('../models/Resource');
const QuizAttempt = require('../models/QuizAttempt');
const ApiError = require('../utils/ApiError');

const getDashboard = async (req, res, next) => {
  try {
    const [totalStudents, totalSubjects, totalTopics, totalQuestions, totalAttempts] =
      await Promise.all([
        User.countDocuments({ role: 'student' }),
        Subject.countDocuments(),
        Topic.countDocuments(),
        Question.countDocuments(),
        QuizAttempt.countDocuments()
      ]);

    const topicDifficulty = await QuizAttempt.aggregate([
      {
        $group: {
          _id: '$topicId',
          averageScore: { $avg: '$score' },
          attempts: { $sum: 1 }
        }
      },
      { $sort: { averageScore: 1 } },
      { $limit: 5 }
    ]);

    const topicIds = topicDifficulty.map((t) => t._id);
    const topics = await Topic.find({ _id: { $in: topicIds } }).lean();
    const topicMap = new Map(topics.map((t) => [t._id.toString(), t.name]));

    const mostDifficultTopics = topicDifficulty.map((t) => ({
      topicId: t._id,
      topicName: topicMap.get(t._id.toString()) || 'Unknown',
      averageScore: Math.round(t.averageScore),
      attempts: t.attempts
    }));

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalSubjects,
        totalTopics,
        totalQuestions,
        totalAttempts,
        mostDifficultTopics
      }
    });
  } catch (err) {
    next(err);
  }
};

const listStudents = async (req, res, next) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();
    res.status(200).json({ success: true, students });
  } catch (err) {
    next(err);
  }
};

const createSubject = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const subject = await Subject.create({ name, description });
    res.status(201).json({ success: true, subject });
  } catch (err) {
    next(err);
  }
};

const updateSubject = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400, 'Invalid subject id');
    const subject = await Subject.findByIdAndUpdate(
      id,
      { name: req.body.name, description: req.body.description },
      { new: true, runValidators: true }
    );
    if (!subject) throw new ApiError(404, 'Subject not found');
    res.status(200).json({ success: true, subject });
  } catch (err) {
    next(err);
  }
};

const deleteSubject = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400, 'Invalid subject id');

    const topicCount = await Topic.countDocuments({ subjectId: id });
    if (topicCount > 0) {
      throw new ApiError(
        409,
        `Cannot delete subject: ${topicCount} topic(s) still reference it. Delete the topics first.`
      );
    }

    const subject = await Subject.findByIdAndDelete(id);
    if (!subject) throw new ApiError(404, 'Subject not found');
    res.status(200).json({ success: true, message: 'Subject deleted' });
  } catch (err) {
    next(err);
  }
};

const createTopic = async (req, res, next) => {
  try {
    const { subjectId, name, description, difficulty } = req.body;
    if (!mongoose.Types.ObjectId.isValid(subjectId)) throw new ApiError(400, 'Invalid subject id');

    const subject = await Subject.findById(subjectId);
    if (!subject) throw new ApiError(404, 'Subject not found');

    const topic = await Topic.create({ subjectId, name, description, difficulty });
    res.status(201).json({ success: true, topic });
  } catch (err) {
    next(err);
  }
};

const updateTopic = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400, 'Invalid topic id');

    const topic = await Topic.findByIdAndUpdate(
      id,
      {
        name: req.body.name,
        description: req.body.description,
        difficulty: req.body.difficulty
      },
      { new: true, runValidators: true }
    );
    if (!topic) throw new ApiError(404, 'Topic not found');
    res.status(200).json({ success: true, topic });
  } catch (err) {
    next(err);
  }
};

const deleteTopic = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400, 'Invalid topic id');

    const [questionCount, resourceCount, attemptCount] = await Promise.all([
      Question.countDocuments({ topicId: id }),
      Resource.countDocuments({ topicId: id }),
      QuizAttempt.countDocuments({ topicId: id })
    ]);

    if (questionCount > 0) {
      throw new ApiError(
        409,
        `Cannot delete topic: ${questionCount} question(s) still reference it.`
      );
    }
    if (resourceCount > 0) {
      throw new ApiError(
        409,
        `Cannot delete topic: ${resourceCount} resource(s) still reference it.`
      );
    }
    if (attemptCount > 0) {
      throw new ApiError(
        409,
        `Cannot delete topic: ${attemptCount} quiz attempt(s) exist. Historical data must be preserved.`
      );
    }

    const topic = await Topic.findByIdAndDelete(id);
    if (!topic) throw new ApiError(404, 'Topic not found');
    res.status(200).json({ success: true, message: 'Topic deleted' });
  } catch (err) {
    next(err);
  }
};

const createQuestion = async (req, res, next) => {
  try {
    const { topicId, questionText, options, correctAnswer, explanation, difficulty } = req.body;
    if (!mongoose.Types.ObjectId.isValid(topicId)) throw new ApiError(400, 'Invalid topic id');

    const topic = await Topic.findById(topicId);
    if (!topic) throw new ApiError(404, 'Topic not found');

    const question = await Question.create({
      topicId,
      questionText,
      options,
      correctAnswer,
      explanation,
      difficulty
    });
    res.status(201).json({ success: true, question });
  } catch (err) {
    next(err);
  }
};

const updateQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400, 'Invalid question id');

    const question = await Question.findByIdAndUpdate(
      id,
      {
        questionText: req.body.questionText,
        options: req.body.options,
        correctAnswer: req.body.correctAnswer,
        explanation: req.body.explanation,
        difficulty: req.body.difficulty
      },
      { new: true, runValidators: true }
    );
    if (!question) throw new ApiError(404, 'Question not found');
    res.status(200).json({ success: true, question });
  } catch (err) {
    next(err);
  }
};

const deleteQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400, 'Invalid question id');
    const question = await Question.findByIdAndDelete(id);
    if (!question) throw new ApiError(404, 'Question not found');
    res.status(200).json({ success: true, message: 'Question deleted' });
  } catch (err) {
    next(err);
  }
};

const listQuestions = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.topicId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.topicId)) {
        throw new ApiError(400, 'Invalid topic id');
      }
      filter.topicId = req.query.topicId;
    }
    const questions = await Question.find(filter).sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, questions });
  } catch (err) {
    next(err);
  }
};

const createResource = async (req, res, next) => {
  try {
    const { topicId, title, description, resourceType, url } = req.body;
    if (!mongoose.Types.ObjectId.isValid(topicId)) throw new ApiError(400, 'Invalid topic id');

    const topic = await Topic.findById(topicId);
    if (!topic) throw new ApiError(404, 'Topic not found');

    const resource = await Resource.create({ topicId, title, description, resourceType, url });
    res.status(201).json({ success: true, resource });
  } catch (err) {
    next(err);
  }
};

const updateResource = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400, 'Invalid resource id');

    const resource = await Resource.findByIdAndUpdate(
      id,
      {
        title: req.body.title,
        description: req.body.description,
        resourceType: req.body.resourceType,
        url: req.body.url
      },
      { new: true, runValidators: true }
    );
    if (!resource) throw new ApiError(404, 'Resource not found');
    res.status(200).json({ success: true, resource });
  } catch (err) {
    next(err);
  }
};

const deleteResource = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400, 'Invalid resource id');
    const resource = await Resource.findByIdAndDelete(id);
    if (!resource) throw new ApiError(404, 'Resource not found');
    res.status(200).json({ success: true, message: 'Resource deleted' });
  } catch (err) {
    next(err);
  }
};

const listResources = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.topicId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.topicId)) {
        throw new ApiError(400, 'Invalid topic id');
      }
      filter.topicId = req.query.topicId;
    }
    const resources = await Resource.find(filter).sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, resources });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboard,
  listStudents,
  createSubject,
  updateSubject,
  deleteSubject,
  createTopic,
  updateTopic,
  deleteTopic,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  listQuestions,
  createResource,
  updateResource,
  deleteResource,
  listResources
};