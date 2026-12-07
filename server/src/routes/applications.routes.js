import { Router } from 'express';
import { all, get, run } from '../db/database.js';

const router = Router();

// Feature 16: Job / internship application tracker (All CRUD)
router.get('/', (req, res) => {
  try {
    const userId = req.user.id;
    const { status, tier } = req.query;

    let sql = 'SELECT * FROM applications WHERE user_id = ?';
    const params = [userId];

    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    if (tier) {
      sql += ' AND tier LIKE ?';
      params.push(`%${tier}%`);
    }

    sql += ' ORDER BY applied_date DESC, id DESC';
    const applications = all(sql, params);
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const userId = req.user.id;
    const {
      company_name, role, stipend_ctc, location, tier, application_type,
      status, applied_date, deadline_date, oa_date, interview_date,
      job_description, eligibility_criteria, notes
    } = req.body;

    if (!company_name || !role) {
      return res.status(400).json({ error: 'Company name and role are required' });
    }

    const result = run(
      `INSERT INTO applications (
        user_id, company_name, role, stipend_ctc, location, tier, application_type,
        status, applied_date, deadline_date, oa_date, interview_date,
        job_description, eligibility_criteria, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId, company_name, role, stipend_ctc || 'Not specified',
        location || 'India', tier || 'Tier 1 - Dream', application_type || 'On-Campus',
        status || 'Applied', applied_date || new Date().toISOString().split('T')[0],
        deadline_date || null, oa_date || null, interview_date || null,
        job_description || '', eligibility_criteria || '', notes || ''
      ]
    );

    const item = get('SELECT * FROM applications WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const userId = req.user.id;
    const {
      company_name, role, stipend_ctc, location, tier, application_type,
      status, deadline_date, oa_date, interview_date, job_description, eligibility_criteria, notes
    } = req.body;

    run(
      `UPDATE applications
       SET company_name = COALESCE(?, company_name),
           role = COALESCE(?, role),
           stipend_ctc = COALESCE(?, stipend_ctc),
           location = COALESCE(?, location),
           tier = COALESCE(?, tier),
           application_type = COALESCE(?, application_type),
           status = COALESCE(?, status),
           deadline_date = COALESCE(?, deadline_date),
           oa_date = COALESCE(?, oa_date),
           interview_date = COALESCE(?, interview_date),
           job_description = COALESCE(?, job_description),
           eligibility_criteria = COALESCE(?, eligibility_criteria),
           notes = COALESCE(?, notes),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
      [
        company_name, role, stipend_ctc, location, tier, application_type,
        status, deadline_date, oa_date, interview_date, job_description, eligibility_criteria, notes,
        req.params.id, userId
      ]
    );

    const item = get('SELECT * FROM applications WHERE id = ?', [req.params.id]);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const userId = req.user.id;
    run('DELETE FROM applications WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 17: Company-wise status
router.get('/by-company', (req, res) => {
  try {
    const userId = req.user.id;
    const items = all(
      'SELECT id, company_name, role, tier, status, stipend_ctc, applied_date, interview_date FROM applications WHERE user_id = ? ORDER BY company_name',
      [userId]
    );
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 18: Deadline reminders
router.get('/deadlines', (req, res) => {
  try {
    const userId = req.user.id;
    const reminders = all(
      `SELECT id, company_name, role, status, deadline_date, oa_date, interview_date
       FROM applications
       WHERE user_id = ? AND (deadline_date IS NOT NULL OR oa_date IS NOT NULL OR interview_date IS NOT NULL)
       ORDER BY COALESCE(interview_date, oa_date, deadline_date) ASC`,
      [userId]
    );

    // Compute urgency badge
    const today = new Date().toISOString().split('T')[0];
    const formatted = reminders.map(r => {
      const nearestEventDate = r.interview_date || r.oa_date || r.deadline_date;
      const type = r.interview_date ? 'Interview Round' : r.oa_date ? 'Online Assessment' : 'Application Deadline';
      const daysLeft = Math.ceil((new Date(nearestEventDate) - new Date(today)) / (1000 * 60 * 60 * 24));

      return {
        ...r,
        nearestEventDate,
        eventType: type,
        daysLeft,
        isUrgent: daysLeft >= 0 && daysLeft <= 3,
        isPast: daysLeft < 0
      };
    });

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 19: Job-description storage
router.get('/:id/jd', (req, res) => {
  try {
    const userId = req.user.id;
    const app = get('SELECT id, company_name, role, job_description, eligibility_criteria FROM applications WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    if (!app) return res.status(404).json({ error: 'Application not found' });
    res.json(app);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/jd', (req, res) => {
  try {
    const userId = req.user.id;
    const { job_description, eligibility_criteria } = req.body;
    run(
      'UPDATE applications SET job_description = ?, eligibility_criteria = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
      [job_description, eligibility_criteria, req.params.id, userId]
    );
    const updated = get('SELECT id, company_name, role, job_description, eligibility_criteria FROM applications WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 20: Application statistics (Conversion funnel)
router.get('/statistics', (req, res) => {
  try {
    const userId = req.user.id;
    const counts = all('SELECT status, COUNT(*) as cnt FROM applications WHERE user_id = ? GROUP BY status', [userId]);

    const statusMap = {
      Applied: 0,
      'OA Scheduled': 0,
      'Technical Round': 0,
      'HR Round': 0,
      Offered: 0,
      Rejected: 0
    };

    counts.forEach(c => {
      if (statusMap[c.status] !== undefined) statusMap[c.status] = c.cnt;
    });

    const total = Object.values(statusMap).reduce((a, b) => a + b, 0);
    const passedOA = statusMap['OA Scheduled'] + statusMap['Technical Round'] + statusMap['HR Round'] + statusMap.Offered;
    const reachedInterviews = statusMap['Technical Round'] + statusMap['HR Round'] + statusMap.Offered;
    const offers = statusMap.Offered;

    res.json({
      total,
      breakdown: statusMap,
      funnel: [
        { stage: 'Applied', count: total, percentage: 100 },
        { stage: 'Assessment Stage', count: passedOA, percentage: total ? Math.round((passedOA / total) * 100) : 0 },
        { stage: 'Interview Stage', count: reachedInterviews, percentage: total ? Math.round((reachedInterviews / total) * 100) : 0 },
        { stage: 'Offers Extended', count: offers, percentage: total ? Math.round((offers / total) * 100) : 0 }
      ],
      conversionRate: total ? Number(((offers / total) * 100).toFixed(1)) : 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
