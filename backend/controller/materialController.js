const { pool } = require('../config/db');

// GET /api/courses/:courseId/materials
const getMaterials = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM course_materials WHERE course_id = ? ORDER BY created_at ASC',
      [req.params.courseId]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/courses/:courseId/materials/:id
const getMaterialById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM course_materials WHERE id = ? AND course_id = ?',
      [req.params.id, req.params.courseId]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Material not found.' });
    const material = rows[0];
    if (material.type === 'quiz') {
      const [questions] = await pool.query(
        `SELECT q.id, q.question, q.created_at,
          JSON_ARRAYAGG(JSON_OBJECT('id', o.id, 'option_text', o.option_text, 'is_correct', o.is_correct)) AS options
         FROM quiz_questions q
         LEFT JOIN question_options o ON o.question_id = q.id
         WHERE q.material_id = ? GROUP BY q.id`,
        [material.id]
      );
      material.questions = questions;
    }
    return res.json({ success: true, data: material });
  } catch (err) {
    next(err);
  }
};

// POST /api/courses/:courseId/materials
const createMaterial = async (req, res, next) => {
  try {
    const { type, title, url } = req.body;
    const [course] = await pool.query('SELECT * FROM courses WHERE id = ?', [req.params.courseId]);
    if (course.length === 0) return res.status(404).json({ success: false, message: 'Course not found.' });
    if (req.user.role !== 'admin' && course[0].created_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    const [result] = await pool.query(
      'INSERT INTO course_materials (course_id, type, title, url) VALUES (?, ?, ?, ?)',
      [req.params.courseId, type, title, url || null]
    );
    return res.status(201).json({
      success: true,
      message: 'Material created successfully.',
      data: { id: result.insertId, course_id: parseInt(req.params.courseId), type, title, url },
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/courses/:courseId/materials/:id
const updateMaterial = async (req, res, next) => {
  try {
    const { title, url } = req.body;
    const [rows] = await pool.query(
      'SELECT m.*, c.created_by FROM course_materials m JOIN courses c ON c.id = m.course_id WHERE m.id = ? AND m.course_id = ?',
      [req.params.id, req.params.courseId]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Material not found.' });
    if (req.user.role !== 'admin' && rows[0].created_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    await pool.query(
      'UPDATE course_materials SET title = COALESCE(?, title), url = COALESCE(?, url) WHERE id = ?',
      [title || null, url || null, req.params.id]
    );
    return res.json({ success: true, message: 'Material updated successfully.' });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/courses/:courseId/materials/:id
const deleteMaterial = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT m.*, c.created_by FROM course_materials m JOIN courses c ON c.id = m.course_id WHERE m.id = ? AND m.course_id = ?',
      [req.params.id, req.params.courseId]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Material not found.' });
    if (req.user.role !== 'admin' && rows[0].created_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    await pool.query('DELETE FROM course_materials WHERE id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Material deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMaterials, getMaterialById, createMaterial, updateMaterial, deleteMaterial };
