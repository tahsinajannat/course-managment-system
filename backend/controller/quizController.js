const { pool } = require('../config/db');

// GET /api/materials/:materialId/questions
const getQuestions = async (req, res, next) => {
  try {
    const [material] = await pool.query('SELECT * FROM course_materials WHERE id = ? AND type = "quiz"', [req.params.materialId]);
    if (material.length === 0) return res.status(404).json({ success: false, message: 'Quiz material not found.' });
    const [questions] = await pool.query(
      `SELECT q.id, q.question, q.created_at,
        JSON_ARRAYAGG(JSON_OBJECT('id', o.id, 'option_text', o.option_text, 'is_correct', o.is_correct)) AS options
       FROM quiz_questions q
       LEFT JOIN question_options o ON o.question_id = q.id
       WHERE q.material_id = ? GROUP BY q.id ORDER BY q.created_at ASC`,
      [req.params.materialId]
    );
    return res.json({ success: true, data: questions });
  } catch (err) {
    next(err);
  }
};

// POST /api/materials/:materialId/questions
const addQuestion = async (req, res, next) => {
  try {
    const { question, options } = req.body;
    // options: [{ option_text, is_correct }]
    if (!options || options.length < 2) {
      return res.status(400).json({ success: false, message: 'Provide at least 2 options.' });
    }
    const hasCorrect = options.some(o => o.is_correct);
    if (!hasCorrect) {
      return res.status(400).json({ success: false, message: 'At least one option must be correct.' });
    }
    const [material] = await pool.query('SELECT * FROM course_materials WHERE id = ? AND type = "quiz"', [req.params.materialId]);
    if (material.length === 0) return res.status(404).json({ success: false, message: 'Quiz material not found.' });
    const [qResult] = await pool.query(
      'INSERT INTO quiz_questions (material_id, question) VALUES (?, ?)',
      [req.params.materialId, question]
    );
    const qId = qResult.insertId;
    const optionRows = options.map(o => [qId, o.option_text, o.is_correct ? 1 : 0]);
    await pool.query('INSERT INTO question_options (question_id, option_text, is_correct) VALUES ?', [optionRows]);
    return res.status(201).json({ success: true, message: 'Question added.', data: { id: qId, question, options } });
  } catch (err) {
    next(err);
  }
};

// PUT /api/questions/:id
const updateQuestion = async (req, res, next) => {
  try {
    const { question } = req.body;
    const [existing] = await pool.query('SELECT * FROM quiz_questions WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Question not found.' });
    await pool.query('UPDATE quiz_questions SET question = ? WHERE id = ?', [question, req.params.id]);
    return res.json({ success: true, message: 'Question updated.' });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/questions/:id
const deleteQuestion = async (req, res, next) => {
  try {
    const [existing] = await pool.query('SELECT * FROM quiz_questions WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ success: false, message: 'Question not found.' });
    await pool.query('DELETE FROM quiz_questions WHERE id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Question deleted.' });
  } catch (err) {
    next(err);
  }
};

// POST /api/materials/:materialId/quiz/submit
const submitQuiz = async (req, res, next) => {
  try {
    // answers: [{ question_id, option_id }]
    const { answers } = req.body;
    if (!answers || answers.length === 0) {
      return res.status(400).json({ success: false, message: 'No answers provided.' });
    }
    const [questions] = await pool.query(
      'SELECT q.id FROM quiz_questions q WHERE q.material_id = ?',
      [req.params.materialId]
    );
    let correct = 0;
    const results = [];
    for (const ans of answers) {
      const [opt] = await pool.query(
        'SELECT is_correct FROM question_options WHERE id = ? AND question_id = ?',
        [ans.option_id, ans.question_id]
      );
      const isCorrect = opt.length > 0 && opt[0].is_correct;
      if (isCorrect) correct++;
      results.push({ question_id: ans.question_id, option_id: ans.option_id, is_correct: isCorrect });
    }
    const score = Math.round((correct / questions.length) * 100);
    return res.json({
      success: true,
      data: { score, correct, total: questions.length, results },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getQuestions, addQuestion, updateQuestion, deleteQuestion, submitQuiz };
