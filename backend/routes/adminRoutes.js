const express = require('express');
const { body } = require('express-validator');
const {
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
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);
router.use(adminOnly);

router.get('/dashboard', getDashboard);
router.get('/students', listStudents);

router.post(
  '/subjects',
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
    body('description').trim().isLength({ min: 1, max: 500 }).withMessage('Description is required')
  ],
  validate,
  createSubject
);
router.put('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

router.post(
  '/topics',
  [
    body('subjectId').notEmpty().withMessage('subjectId is required'),
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
    body('description').trim().isLength({ min: 1, max: 500 }).withMessage('Description is required'),
    body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard'])
  ],
  validate,
  createTopic
);
router.put('/topics/:id', updateTopic);
router.delete('/topics/:id', deleteTopic);

router.get('/questions', listQuestions);
router.post(
  '/questions',
  [
    body('topicId').notEmpty().withMessage('topicId is required'),
    body('questionText').trim().notEmpty().withMessage('questionText is required'),
    body('options').isArray({ min: 4, max: 4 }).withMessage('Exactly 4 options required'),
    body('correctAnswer').isInt({ min: 0, max: 3 }).withMessage('correctAnswer must be 0-3'),
    body('explanation').trim().notEmpty().withMessage('explanation is required'),
    body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard'])
  ],
  validate,
  createQuestion
);
router.put('/questions/:id', updateQuestion);
router.delete('/questions/:id', deleteQuestion);

router.get('/resources', listResources);
router.post(
  '/resources',
  [
    body('topicId').notEmpty().withMessage('topicId is required'),
    body('title').trim().notEmpty().withMessage('title is required'),
    body('description').trim().notEmpty().withMessage('description is required'),
    body('resourceType')
      .isIn(['Article', 'Video', 'Tutorial', 'Documentation', 'Practice', 'Notes'])
      .withMessage('Invalid resourceType'),
    body('url').trim().notEmpty().withMessage('url is required')
  ],
  validate,
  createResource
);
router.put('/resources/:id', updateResource);
router.delete('/resources/:id', deleteResource);

module.exports = router;