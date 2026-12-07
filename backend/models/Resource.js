const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
      maxlength: [200, 'Title must be at most 200 characters']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [500, 'Description must be at most 500 characters']
    },
    resourceType: {
      type: String,
      enum: ['Article', 'Video', 'Tutorial', 'Documentation', 'Practice', 'Notes'],
      required: true
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true
    }
  },
  { timestamps: true }
);

resourceSchema.index({ topicId: 1 });

module.exports = mongoose.model('Resource', resourceSchema);