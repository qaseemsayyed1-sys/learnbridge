const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
      index: true
    },
    questionText: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true
    },
    options: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length === 4,
        message: 'Exactly four options are required'
      },
      required: true
    },
    correctAnswer: {
      type: Number,
      required: true,
      min: 0,
      max: 3
    },
    explanation: {
      type: String,
      required: [true, 'Explanation is required'],
      trim: true
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium'
    }
  },
  { timestamps: true }
);

questionSchema.index({ topicId: 1 });

questionSchema.methods.toPublicJSON = function () {
  return {
    _id: this._id,
    topicId: this.topicId,
    questionText: this.questionText,
    options: this.options,
    difficulty: this.difficulty
  };
};

module.exports = mongoose.model('Question', questionSchema);