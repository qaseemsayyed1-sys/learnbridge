const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Topic name is required'],
      trim: true,
      minlength: [2, 'Topic name must be at least 2 characters'],
      maxlength: [100, 'Topic name must be at most 100 characters']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [500, 'Description must be at most 500 characters']
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium'
    }
  },
  { timestamps: true }
);

topicSchema.index({ subjectId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Topic', topicSchema);