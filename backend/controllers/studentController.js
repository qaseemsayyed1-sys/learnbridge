const bcrypt = require('bcryptjs');
const User = require('../models/User');
const QuizAttempt = require('../models/QuizAttempt');
const ApiError = require('../utils/ApiError');
const { getDashboardAnalytics } = require('../services/analyticsService');

const getDashboard = async (req, res, next) => {
  try {
    const analytics = await getDashboardAnalytics(req.user._id);
    res.status(200).json({
      success: true,
      user: {
        name: req.user.name,
        email: req.user.email
      },
      dashboard: analytics
    });
  } catch (err) {
    next(err);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const attemptsCount = await QuizAttempt.countDocuments({ userId: req.user._id });
    res.status(200).json({
      success: true,
      profile: {
        ...req.user.toSafeJSON(),
        totalQuizzesAttempted: attemptsCount
      }
    });
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || name.trim().length < 2) {
      throw new ApiError(400, 'Name must be at least 2 characters');
    }
    req.user.name = name.trim();
    await req.user.save();
    res.status(200).json({
      success: true,
      message: 'Profile updated',
      user: req.user.toSafeJSON()
    });
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      throw new ApiError(400, 'Current and new password are required');
    }
    if (newPassword.length < 8) {
      throw new ApiError(400, 'New password must be at least 8 characters');
    }

    const user = await User.findById(req.user._id);
    if (!user) throw new ApiError(404, 'User not found');

    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) {
      throw new ApiError(401, 'Current password is incorrect');
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboard,
  getProfile,
  updateProfile,
  changePassword
};