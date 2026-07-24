const { pool } = require('../config/db');

// GET /api/courses
const getAllCourses = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = [];
    const params = [];
    if (category) { where.push('c.category = ?'); params.push(category); }
    if (search) { where.push('c.title LIKE ?'); params.push(`%${search}%`); }
    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [rows] = await pool.query(
      `SELECT c.*, u.name AS instructor_name FROM courses c
       LEFT JOIN users u ON c.created_by = u.id
       ${whereStr} ORDER BY c.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM courses c ${whereStr}`, params);
    return res.json({ success: true, data: rows, pagination: { page: parseInt(page), limit: parseInt(limit), total } });
  } catch (err) {
    next(err);
  }
};

// GET /api/courses/:id
const getCourseById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, u.name AS instructor_name FROM courses c
       LEFT JOIN users u ON c.created_by = u.id WHERE c.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Course not found.' });
    const [materials] = await pool.query(
      'SELECT id, type, title, url, created_at FROM course_materials WHERE course_id = ? ORDER BY created_at ASC',
      [req.params.id]
    );
    return res.json({ success: true, data: { ...rows[0], materials } });
  } catch (err) {
    next(err);
  }
};

// POST /api/courses
const createCourse = async (req, res, next) => {
  try {
    const { title, description, category } = req.body;
    const [result] = await pool.query(
      'INSERT INTO courses (title, description, category, created_by) VALUES (?, ?, ?, ?)',
      [title, description || null, category || null, req.user.id]
    );
    return res.status(201).json({
      success: true,
      message: 'Course created successfully.',
      data: { id: result.insertId, title, description, category, created_by: req.user.id },
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/courses/:id
const updateCourse = async (req, res, next) => {
  try {
    const { title, description, category } = req.body;
    const [existing] = await pool.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Course not found.' });
    const course = existing[0];
    if (req.user.role !== 'admin' && course.created_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this course.' });
    }
    await pool.query(
      'UPDATE courses SET title = COALESCE(?, title), description = COALESCE(?, description), category = COALESCE(?, category) WHERE id = ?',
      [title || null, description || null, category || null, req.params.id]
    );
    return res.json({ success: true, message: 'Course updated successfully.' });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/courses/:id
const deleteCourse = async (req, res, next) => {
  try {
    const [existing] = await pool.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Course not found.' });
    const course = existing[0];
    if (req.user.role !== 'admin' && course.created_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this course.' });
    }
    await pool.query('DELETE FROM courses WHERE id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Course deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

const getCreatorCourses = async (req, res) => {
  try {
    console.log("Fetching courses for creator ID:", req.user.id);
    const [courses] = await pool.query(
      'SELECT * FROM courses WHERE created_by = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    return res.json({ success: true, data: courses });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse, getCreatorCourses };
