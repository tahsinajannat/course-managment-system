const { pool } = require('../config/db');

// POST /api/enrollments
const enroll = async (req, res, next) => {
  try {
    const { course_id } = req.body;
    const studentId = req.user.id;
    const [course] = await pool.query('SELECT id FROM courses WHERE id = ?', [course_id]);
    if (course.length === 0) return res.status(404).json({ success: false, message: 'Course not found.' });
    const [existing] = await pool.query(
      'SELECT id FROM course_enrollments WHERE course_id = ? AND student_id = ?',
      [course_id, studentId]
    );
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Already enrolled in this course.' });
    }
    const [result] = await pool.query(
      'INSERT INTO course_enrollments (course_id, student_id) VALUES (?, ?)',
      [course_id, studentId]
    );
    return res.status(201).json({
      success: true,
      message: 'Enrolled successfully.',
      data: { id: result.insertId, course_id, student_id: studentId, status: 'active' },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/enrollments/my
const getMyEnrollments = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.*, c.title AS course_title, c.category, c.description
       FROM course_enrollments e
       JOIN courses c ON c.id = e.course_id
       WHERE e.student_id = ? ORDER BY e.enrolled_at DESC`,
      [req.user.id]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/courses/:courseId/enrollments  (instructor/admin)
const getCourseEnrollments = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.*, u.name AS student_name, u.email AS student_email
       FROM course_enrollments e
       JOIN users u ON u.id = e.student_id
       WHERE e.course_id = ? ORDER BY e.enrolled_at DESC`,
      [req.params.courseId]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// PUT /api/enrollments/:id/status
const updateEnrollmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['active', 'completed', 'dropped'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }
    const [existing] = await pool.query('SELECT * FROM course_enrollments WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Enrollment not found.' });
    if (req.user.role === 'student' && existing[0].student_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    await pool.query('UPDATE course_enrollments SET status = ? WHERE id = ?', [status, req.params.id]);
    return res.json({ success: true, message: 'Enrollment status updated.' });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/enrollments/:id  (unenroll)
const unenroll = async (req, res, next) => {
  try {
    const [existing] = await pool.query('SELECT * FROM course_enrollments WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Enrollment not found.' });
    if (req.user.role !== 'admin' && existing[0].student_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    await pool.query('DELETE FROM course_enrollments WHERE id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Unenrolled successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { enroll, getMyEnrollments, getCourseEnrollments, updateEnrollmentStatus, unenroll };
