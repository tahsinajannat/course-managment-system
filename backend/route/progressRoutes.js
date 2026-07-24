const express = require('express');
const router = express.Router();
const { markComplete, getCourseProgress } = require('../controller/progressController');
const { authenticate } = require('../middleware/auth');

router.post('/complete', authenticate, markComplete);
router.get('/course/:courseId', authenticate, getCourseProgress);

module.exports = router;
