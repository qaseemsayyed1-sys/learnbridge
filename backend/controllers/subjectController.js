const Subject = require('../models/Subject');
const Topic = require('../models/Topic');
const ApiError = require('../utils/ApiError');

const listSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find().sort({ name: 1 }).lean();
    res.status(200).json({ success: true, subjects });
  } catch (err) {
    next(err);
  }
};

const getSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id).lean();
    if (!subject) {
      throw new ApiError(404, 'Subject not found');
    }
    const topics = await Topic.find({ subjectId: subject._id }).sort({ name: 1 }).lean();
    res.status(200).json({ success: true, subject, topics });
  } catch (err) {
    next(err);
  }
};

module.exports = { listSubjects, getSubject };