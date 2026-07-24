const { pool } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// POST /api/certificates/generate
const generateCertificate = async (req, res, next) => {
  try {
    const { course_id } = req.body;
    const studentId = req.user.id;
    // Check enrollment is completed
    const [enrollment] = await pool.query(
      'SELECT * FROM course_enrollments WHERE student_id = ? AND course_id = ? AND status = "completed"',
      [studentId, course_id]
    );
    if (enrollment.length === 0) {
      return res.status(400).json({ success: false, message: 'Course not completed yet. Complete all materials first.' });
    }
    // Check if certificate already issued
    const [existing] = await pool.query(
      'SELECT * FROM certificates WHERE student_id = ? AND course_id = ?',
      [studentId, course_id]
    );
    if (existing.length > 0) {
      return res.json({ success: true, message: 'Certificate already issued.', data: existing[0] });
    }
    const certificateCode = `CERT-${uuidv4().toUpperCase().split('-')[0]}-${Date.now()}`;
    const [result] = await pool.query(
      'INSERT INTO certificates (student_id, course_id, certificate_code) VALUES (?, ?, ?)',
      [studentId, course_id, certificateCode]
    );
    return res.status(201).json({
      success: true,
      message: 'Certificate generated successfully.',
      data: { id: result.insertId, student_id: studentId, course_id, certificate_code: certificateCode },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/certificates/my
const getMyCertificates = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT cert.*, c.title AS course_title, u.name AS student_name
       FROM certificates cert
       JOIN courses c ON c.id = cert.course_id
       JOIN users u ON u.id = cert.student_id
       WHERE cert.student_id = ? ORDER BY cert.created_at DESC`,
      [req.user.id]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/certificates/verify/:code
const verifyCertificate = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT cert.*, c.title AS course_title, u.name AS student_name
       FROM certificates cert
       JOIN courses c ON c.id = cert.course_id
       JOIN users u ON u.id = cert.student_id
       WHERE cert.certificate_code = ?`,
      [req.params.code]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Certificate not found or invalid.' });
    }
    return res.json({ success: true, message: 'Certificate is valid.', data: rows[0] });
  } catch (err) {
    next(err);
  }
};

//GET-/api/courses/:courseId/certificates  
const getCourseCertificates = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT cert.*, u.name AS student_name, u.email AS student_email
       FROM certificates cert
       JOIN users u ON u.id = cert.student_id
       WHERE cert.course_id = ? ORDER BY cert.created_at DESC`,
      [req.params.courseId]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

module.exports = { generateCertificate, getMyCertificates, verifyCertificate, getCourseCertificates };
