const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse,getCreatorCourses } = require('../controller/courseController');
const { getMaterials, getMaterialById, createMaterial, updateMaterial, deleteMaterial } = require('../controller/materialController');
const { getCourseEnrollments } = require('../controller/enrollmentController');
const { getCourseCertificates } = require('../controller/certificateController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.get('/', getAllCourses);
router.get("/creator", authenticate, getCreatorCourses);
router.get('/:id', getCourseById);

router.post('/', authenticate, authorize('instructor', 'admin'), [
  body('title').notEmpty().withMessage('Title is required'),
], validate, createCourse);

router.put('/:id', authenticate, authorize('instructor', 'admin'), updateCourse);
router.delete('/:id', authenticate, authorize('instructor', 'admin'), deleteCourse);

// Materials nested routes
router.get('/:courseId/materials', authenticate, getMaterials);
router.get('/:courseId/materials/:id', authenticate, getMaterialById);
router.post('/:courseId/materials', authenticate, authorize('instructor', 'admin'), [
  body('type').isIn(['video', 'quiz', 'article']).withMessage('Type must be video, quiz, or article'),
  body('title').notEmpty().withMessage('Title is required'),
], validate, createMaterial);
router.put('/:courseId/materials/:id', authenticate, authorize('instructor', 'admin'), updateMaterial);
router.delete('/:courseId/materials/:id', authenticate, authorize('instructor', 'admin'), deleteMaterial);

// Enrollment listing
router.get('/:courseId/enrollments', authenticate, authorize('instructor', 'admin'), getCourseEnrollments);

// Certificates listing
router.get('/:courseId/certificates', authenticate, authorize('instructor', 'admin'), getCourseCertificates);
//get course by creators

module.exports = router;
