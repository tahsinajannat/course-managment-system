const express = require('express');
const router = express.Router();
const { enroll, getMyEnrollments, getCourseEnrollments, updateEnrollmentStatus, unenroll } = require('../controller/enrollmentController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/', authenticate, enroll);
router.get('/my', authenticate, getMyEnrollments);
router.get('/course/:courseId', authenticate, authorize('instructor', 'admin'), getCourseEnrollments);
router.put('/:id/status', authenticate, updateEnrollmentStatus);
router.delete('/:id', authenticate, unenroll);

module.exports = router;
