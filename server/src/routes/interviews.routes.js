import { Router } from 'express';
import { all, get, run } from '../db/database.js';

const router = Router();

// Feature 21: Mock interview tracker
router.get('/mocks', (req, res) => {
  try {
    const userId = req.user.id;
    const mocks = all('SELECT * FROM mock_interviews WHERE user_id = ? ORDER BY date DESC', [userId]);
    res.json(mocks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/mocks', (req, res) => {
  try {
    const userId = req.user.id;
    const {
      interviewer_name, interview_type, date, duration_minutes,
      rating_out_of_10, strengths, weaknesses, questions_asked, recommendations
    } = req.body;

    const result = run(
      `INSERT INTO mock_interviews (
        user_id, interviewer_name, interview_type, date, duration_minutes,
        rating_out_of_10, strengths, weaknesses, questions_asked, recommendations
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId, interviewer_name || 'Senior Peer', interview_type || 'Technical DSA',
        date || new Date().toISOString().split('T')[0],
        duration_minutes || 45, rating_out_of_10 || 7.0,
        strengths || '', weaknesses || '', questions_asked || '', recommendations || ''
      ]
    );

    const item = get('SELECT * FROM mock_interviews WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/mocks/:id', (req, res) => {
  try {
    const userId = req.user.id;
    run('DELETE FROM mock_interviews WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 22: Technical question bank
router.get('/questions', (req, res) => {
  try {
    const { topic, difficulty, company, search } = req.query;
    let sql = 'SELECT * FROM technical_question_bank WHERE 1=1';
    const params = [];

    if (topic) {
      sql += ' AND topic = ?';
      params.push(topic);
    }
    if (difficulty) {
      sql += ' AND difficulty = ?';
      params.push(difficulty);
    }
    if (company) {
      sql += ' AND company_tag LIKE ?';
      params.push(`%${company}%`);
    }
    if (search) {
      sql += ' AND (question LIKE ? OR model_answer LIKE ? OR subtopic LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY frequency_rating DESC, id ASC';
    const bank = all(sql, params);
    res.json(bank);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/questions', (req, res) => {
  try {
    const { topic, subtopic, company_tag, question, model_answer, code_snippet, difficulty, frequency_rating } = req.body;
    if (!topic || !question || !model_answer) {
      return res.status(400).json({ error: 'Topic, question and model answer are required' });
    }
    const result = run(
      `INSERT INTO technical_question_bank (topic, subtopic, company_tag, question, model_answer, code_snippet, difficulty, frequency_rating)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [topic, subtopic || '', company_tag || 'Tech Companies', question, model_answer, code_snippet || '', difficulty || 'Medium', frequency_rating || 3]
    );
    const item = get('SELECT * FROM technical_question_bank WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 23: HR interview preparation (STAR framework)
router.get('/hr-prep', (req, res) => {
  try {
    const userId = req.user.id;
    const hrItems = all('SELECT * FROM hr_question_prep WHERE user_id = ? ORDER BY id ASC', [userId]);
    res.json(hrItems);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/hr-prep', (req, res) => {
  try {
    const userId = req.user.id;
    const { question, category, star_situation, star_task, star_action, star_result, sample_response, is_prepared } = req.body;
    if (!question) return res.status(400).json({ error: 'Question is required' });

    const result = run(
      `INSERT INTO hr_question_prep (user_id, question, category, star_situation, star_task, star_action, star_result, sample_response, is_prepared)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId, question, category || 'Behavioral',
        star_situation || '', star_task || '', star_action || '', star_result || '',
        sample_response || '', is_prepared ? 1 : 0
      ]
    );
    const item = get('SELECT * FROM hr_question_prep WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/hr-prep/:id', (req, res) => {
  try {
    const userId = req.user.id;
    const { star_situation, star_task, star_action, star_result, sample_response, is_prepared } = req.body;
    run(
      `UPDATE hr_question_prep
       SET star_situation = COALESCE(?, star_situation),
           star_task = COALESCE(?, star_task),
           star_action = COALESCE(?, star_action),
           star_result = COALESCE(?, star_result),
           sample_response = COALESCE(?, sample_response),
           is_prepared = COALESCE(?, is_prepared),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
      [star_situation, star_task, star_action, star_result, sample_response, is_prepared !== undefined ? (is_prepared ? 1 : 0) : null, req.params.id, userId]
    );
    const item = get('SELECT * FROM hr_question_prep WHERE id = ?', [req.params.id]);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 24: Interview feedback recording
router.get('/feedback', (req, res) => {
  try {
    const userId = req.user.id;
    const feedbacks = all('SELECT * FROM interview_feedback WHERE user_id = ? ORDER BY interview_date DESC', [userId]);
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/feedback', (req, res) => {
  try {
    const userId = req.user.id;
    const { company_name, round_name, interview_date, verdict, technical_score, communication_score, questions_faced, reflection_notes } = req.body;
    const result = run(
      `INSERT INTO interview_feedback (
        user_id, company_name, round_name, interview_date, verdict,
        technical_score, communication_score, questions_faced, reflection_notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId, company_name, round_name || 'Technical Round 1',
        interview_date || new Date().toISOString().split('T')[0],
        verdict || 'Passed', technical_score || 8.0, communication_score || 8.0,
        questions_faced || '', reflection_notes || ''
      ]
    );
    const item = get('SELECT * FROM interview_feedback WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/feedback/:id', (req, res) => {
  try {
    const userId = req.user.id;
    run('DELETE FROM interview_feedback WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 25: Interview analytics
router.get('/analytics', (req, res) => {
  try {
    const userId = req.user.id;
    const mocks = all('SELECT rating_out_of_10, interview_type, date FROM mock_interviews WHERE user_id = ? ORDER BY date ASC', [userId]);
    const feedbacks = all('SELECT technical_score, communication_score, verdict FROM interview_feedback WHERE user_id = ?', [userId]);

    const avgMockRating = mocks.length ? Number((mocks.reduce((s, m) => s + m.rating_out_of_10, 0) / mocks.length).toFixed(1)) : 7.5;
    const avgTechScore = feedbacks.length ? Number((feedbacks.reduce((s, f) => s + f.technical_score, 0) / feedbacks.length).toFixed(1)) : 8.0;
    const avgCommScore = feedbacks.length ? Number((feedbacks.reduce((s, f) => s + f.communication_score, 0) / feedbacks.length).toFixed(1)) : 8.2;

    const roundTypeBreakdown = {};
    mocks.forEach(m => {
      roundTypeBreakdown[m.interview_type] = (roundTypeBreakdown[m.interview_type] || 0) + 1;
    });

    res.json({
      totalMocks: mocks.length,
      averageMockRating: avgMockRating,
      averageTechnicalScore: avgTechScore,
      averageCommunicationScore: avgCommScore,
      roundTypeDistribution: roundTypeBreakdown,
      progressionHistory: mocks.map(m => ({ date: m.date, rating: m.rating_out_of_10, type: m.interview_type }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
