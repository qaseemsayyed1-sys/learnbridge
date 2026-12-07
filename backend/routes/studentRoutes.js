const express = require('express');
const { body } = require('express-validator');
const {
  getDashboard,
  getProfile,
  updateProfile,
  changePassword
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/profile', getProfile);

router.put(
  '/profile',
  [body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters')],
  validate,
  updateProfile
);

router.put(
  '/change-password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters')
  ],
  validate,
  changePassword
);

module.exports = router;