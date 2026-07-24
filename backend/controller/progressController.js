const { pool } = require('../config/db');

// POST /api/progress/complete
const markComplete = async (req, res, next) => {
  try {
    const { material_id } = req.body;
    const studentId = req.user.id;
    const [material] = await pool.query('SELECT * FROM course_materials WHERE id = ?', [material_id]);
    if (material.length === 0) return res.status(404).json({ success: false, message: 'Material not found.' });
    const [existing] = await pool.query(
      'SELECT * FROM material_completion WHERE student_id = ? AND material_id = ?',
      [studentId, material_id]
    );
    if (existing.length > 0) {
      await pool.query(
        'UPDATE material_completion SET is_completed = TRUE, completed_at = NOW() WHERE student_id = ? AND material_id = ?',
        [studentId, material_id]
      );
    } else {
      await pool.query(
        'INSERT INTO material_completion (student_id, material_id, is_completed, completed_at) VALUES (?, ?, TRUE, NOW())',
        [studentId, material_id]
      );
    }
    // Check if all materials in the course are completed -> update enrollment to completed
    const courseId = material[0].course_id;
    const [[{ totalMaterials }]] = await pool.query(
      'SELECT COUNT(*) AS totalMaterials FROM course_materials WHERE course_id = ?',
      [courseId]
    );
    const [[{ completedMaterials }]] = await pool.query(
      `SELECT COUNT(*) AS completedMaterials FROM material_completion mc
       JOIN course_materials cm ON cm.id = mc.material_id
       WHERE mc.student_id = ? AND cm.course_id = ? AND mc.is_completed = TRUE`,
      [studentId, courseId]
    );
    if (totalMaterials > 0 && completedMaterials >= totalMaterials) {
      await pool.query(
        'UPDATE course_enrollments SET status = "completed" WHERE student_id = ? AND course_id = ?',
        [studentId, courseId]
      );
    }
    return res.json({ success: true, message: 'Material marked as completed.', data: { material_id, completed: true } });
  } catch (err) {
    next(err);
  }
};

// GET /api/progress/course/:courseId
const getCourseProgress = async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const courseId = req.params.courseId;
    const [materials] = await pool.query(
      `SELECT cm.id, cm.title, cm.type,
        COALESCE(mc.is_completed, FALSE) AS is_completed,
        mc.completed_at
       FROM course_materials cm
       LEFT JOIN material_completion mc ON mc.material_id = cm.id AND mc.student_id = ?
       WHERE cm.course_id = ? ORDER BY cm.created_at ASC`,
      [studentId, courseId]
    );
    const total = materials.length;
    const completed = materials.filter(m => m.is_completed).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return res.json({ success: true, data: { total, completed, percentage, materials } });
  } catch (err) {
    next(err);
  }
};

module.exports = { markComplete, getCourseProgress };
