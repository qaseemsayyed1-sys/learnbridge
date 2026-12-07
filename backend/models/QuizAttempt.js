const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true
    },
    selectedOption: {
      type: Number,
      default: null
    },
    correctOption: {
      type: Number,
      required: true
    },
    isCorrect: {
      type: Boolean,
      required: true
    }
  },
  { _id: false }
);

const quizAttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
      index: true
    },
    totalQuestions: {
      type: Number,
      required: true,
      min: 0
    },
    correctAnswers: {
      type: Number,
      required: true,
      min: 0
    },
    incorrectAnswers: {
      type: Number,
      required: true,
      min: 0
    },
    unanswered: {
      type: Number,
      required: true,
      min: 0
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    classification: {
      type: String,
      enum: ['Weak', 'Average', 'Strong'],
      required: true
    },
    answers: {
      type: [answerSchema],
      required: true
    },
    attemptedAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  { timestamps: true }
);

quizAttemptSchema.index({ userId: 1, topicId: 1, attemptedAt: -1 });

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);