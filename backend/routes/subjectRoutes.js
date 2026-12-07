const express = require('express');
const { listSubjects, getSubject } = require('../controllers/subjectController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', listSubjects);
router.get('/:id', getSubject);

module.exports = router;