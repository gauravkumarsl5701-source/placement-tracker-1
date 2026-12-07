import { Router } from 'express';
import { all, get, run } from '../db/database.js';
import { extractTextFromFileUrl, extractSkillsFromResumeText } from '../utils/resumeSkillExtractor.js';

const router = Router();

function syncExtractedSkillsToProfile(userId, extractedSkills) {
  const existing = all('SELECT LOWER(skill_name) as lower_name FROM skill_profiles WHERE user_id = ?', [userId]);
  const existingSet = new Set(existing.map(s => s.lower_name));

  let addedCount = 0;
  for (const skill of extractedSkills) {
    if (!existingSet.has(skill.skill_name.toLowerCase())) {
      run(
        `INSERT INTO skill_profiles (user_id, skill_name, category, proficiency, verified, notes)
         VALUES (?, ?, ?, ?, 1, ?)`,
        [userId, skill.skill_name, skill.category, skill.proficiency || 3, skill.notes || 'Extracted from Resume']
      );
      existingSet.add(skill.skill_name.toLowerCase());
      addedCount++;
    }
  }
  return addedCount;
}

// Feature 1: Student profile management
router.get('/', (req, res) => {
  try {
    const userId = req.user.id;
    const profile = get('SELECT id, email, full_name, roll_number, college, branch, batch_year, target_role, target_companies, bio, avatar_url FROM users WHERE id = ?', [userId]);
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/', (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, roll_number, college, branch, batch_year, target_role, target_companies, bio, avatar_url } = req.body;
    run(
      `UPDATE users
       SET full_name = COALESCE(?, full_name),
           roll_number = COALESCE(?, roll_number),
           college = COALESCE(?, college),
           branch = COALESCE(?, branch),
           batch_year = COALESCE(?, batch_year),
           target_role = COALESCE(?, target_role),
           target_companies = COALESCE(?, target_companies),
           bio = COALESCE(?, bio),
           avatar_url = COALESCE(?, avatar_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [full_name, roll_number, college, branch, batch_year, target_role, target_companies, bio, avatar_url, userId]
    );
    const updated = get('SELECT id, email, full_name, roll_number, college, branch, batch_year, target_role, target_companies, bio, avatar_url FROM users WHERE id = ?', [userId]);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 2: Academic performance tracking
router.get('/academics', (req, res) => {
  try {
    const userId = req.user.id;
    let record = get('SELECT * FROM academic_records WHERE user_id = ?', [userId]);
    if (!record) {
      run('INSERT INTO academic_records (user_id) VALUES (?)', [userId]);
      record = get('SELECT * FROM academic_records WHERE user_id = ?', [userId]);
    }
    if (record.semester_gpas && typeof record.semester_gpas === 'string') {
      try {
        record.semester_gpas = JSON.parse(record.semester_gpas);
      } catch (e) {
        record.semester_gpas = [];
      }
    }
    res.json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/academics', (req, res) => {
  try {
    const userId = req.user.id;
    const { cgpa, tenth_percentage, twelfth_percentage, active_backlogs, semester_gpas } = req.body;
    const semGpasStr = semester_gpas ? JSON.stringify(semester_gpas) : null;

    run(
      `UPDATE academic_records
       SET cgpa = COALESCE(?, cgpa),
           tenth_percentage = COALESCE(?, tenth_percentage),
           twelfth_percentage = COALESCE(?, twelfth_percentage),
           active_backlogs = COALESCE(?, active_backlogs),
           semester_gpas = COALESCE(?, semester_gpas),
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = ?`,
      [cgpa, tenth_percentage, twelfth_percentage, active_backlogs, semGpasStr, userId]
    );

    const updated = get('SELECT * FROM academic_records WHERE user_id = ?', [userId]);
    if (updated.semester_gpas) updated.semester_gpas = JSON.parse(updated.semester_gpas);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 3: Skill profile
router.get('/skills', (req, res) => {
  try {
    const userId = req.user.id;
    const skills = all('SELECT * FROM skill_profiles WHERE user_id = ? ORDER BY category, proficiency DESC', [userId]);
    res.json(skills);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/skills', (req, res) => {
  try {
    const userId = req.user.id;
    const { skill_name, category, proficiency, notes } = req.body;
    if (!skill_name || !category) {
      return res.status(400).json({ error: 'Skill name and category are required' });
    }
    const result = run(
      `INSERT INTO skill_profiles (user_id, skill_name, category, proficiency, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, skill_name, category, proficiency || 3, notes || '']
    );
    const item = get('SELECT * FROM skill_profiles WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/skills/:id', (req, res) => {
  try {
    const userId = req.user.id;
    const skillId = req.params.id;
    const { proficiency, notes } = req.body;
    run(
      'UPDATE skill_profiles SET proficiency = ?, notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
      [proficiency, notes, skillId, userId]
    );
    const item = get('SELECT * FROM skill_profiles WHERE id = ?', [skillId]);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/skills/:id', (req, res) => {
  try {
    const userId = req.user.id;
    run('DELETE FROM skill_profiles WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 4: Resume upload / management
router.get('/resumes', (req, res) => {
  try {
    const userId = req.user.id;
    const resumes = all('SELECT * FROM resumes WHERE user_id = ? ORDER BY uploaded_at DESC', [userId]);
    res.json(resumes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/resumes', async (req, res) => {
  try {
    const userId = req.user.id;
    const { version_name, target_role, file_url, resume_text, is_primary } = req.body;

    // Extract text from uploaded PDF/TXT file if provided, and combine with pasted resume_text
    const parsedFileText = await extractTextFromFileUrl(file_url);
    const combinedResumeText = [resume_text || '', parsedFileText || ''].filter(Boolean).join('\n');

    // Deterministic ATS Keyword Analyzer
    const targetKeywords = [
      'data structures', 'algorithms', 'system design', 'rest api', 'sql',
      'microservices', 'concurrency', 'docker', 'react', 'node.js', 'git', 'c++', 'java', 'python'
    ];
    const textToCheck = (combinedResumeText + ' ' + (version_name || '') + ' ' + (target_role || '')).toLowerCase();
    const matched = targetKeywords.filter(k => textToCheck.includes(k));
    const missing = targetKeywords.filter(k => !matched.includes(k));
    const atsScore = combinedResumeText.trim()
      ? Math.min(100, Math.round((matched.length / targetKeywords.length) * 100))
      : 0;

    // Extract structured skills from resume and sync to user's skill_profiles
    const extractedSkills = extractSkillsFromResumeText(combinedResumeText);
    const addedSkillsCount = syncExtractedSkillsToProfile(userId, extractedSkills);

    const existingCount = get('SELECT COUNT(*) as cnt FROM resumes WHERE user_id = ?', [userId])?.cnt || 0;
    const shouldBePrimary = existingCount === 0 || is_primary ? 1 : 0;
    if (shouldBePrimary) {
      run('UPDATE resumes SET is_primary = 0 WHERE user_id = ?', [userId]);
    }

    const result = run(
      `INSERT INTO resumes (user_id, version_name, target_role, file_url, ats_score, matched_keywords, missing_keywords, is_primary)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, version_name || 'Resume_v1.pdf', target_role || 'Software Engineer', file_url || '', atsScore, matched.join(', '), missing.join(', '), shouldBePrimary]
    );

    const item = get('SELECT * FROM resumes WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({
      ...item,
      extracted_skills: extractedSkills,
      added_skills_count: addedSkillsCount
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/resumes/:id/extract-skills', async (req, res) => {
  try {
    const userId = req.user.id;
    const resume = get('SELECT * FROM resumes WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    const parsedFileText = await extractTextFromFileUrl(resume.file_url);
    const combinedText = [req.body?.resume_text || '', parsedFileText || '', resume.matched_keywords || '']
      .filter(Boolean)
      .join('\n');

    const extractedSkills = extractSkillsFromResumeText(combinedText);
    const addedCount = syncExtractedSkillsToProfile(userId, extractedSkills);
    const allSkills = all('SELECT * FROM skill_profiles WHERE user_id = ? ORDER BY category, proficiency DESC', [userId]);

    res.json({
      addedCount,
      totalExtracted: extractedSkills.length,
      extractedSkills,
      skills: allSkills
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/skills/extract-from-resume', async (req, res) => {
  try {
    const userId = req.user.id;
    const resume = get(
      'SELECT * FROM resumes WHERE user_id = ? ORDER BY is_primary DESC, uploaded_at DESC LIMIT 1',
      [userId]
    );

    if (!resume && !req.body?.resume_text) {
      return res.status(400).json({ error: 'No resume uploaded yet. Please upload a resume first.' });
    }

    const parsedFileText = resume ? await extractTextFromFileUrl(resume.file_url) : '';
    const combinedText = [req.body?.resume_text || '', parsedFileText || '', resume?.matched_keywords || '']
      .filter(Boolean)
      .join('\n');

    const extractedSkills = extractSkillsFromResumeText(combinedText);
    const addedCount = syncExtractedSkillsToProfile(userId, extractedSkills);
    const allSkills = all('SELECT * FROM skill_profiles WHERE user_id = ? ORDER BY category, proficiency DESC', [userId]);

    res.json({
      resumeName: resume?.version_name || 'Pasted Text',
      addedCount,
      totalExtracted: extractedSkills.length,
      extractedSkills,
      skills: allSkills
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/resumes/:id/primary', (req, res) => {
  try {
    const userId = req.user.id;
    run('UPDATE resumes SET is_primary = 0 WHERE user_id = ?', [userId]);
    run('UPDATE resumes SET is_primary = 1 WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    const item = get('SELECT * FROM resumes WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/resumes/:id', (req, res) => {
  try {
    const userId = req.user.id;
    run('DELETE FROM resumes WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 5: Portfolio / GitHub integration
router.get('/external', (req, res) => {
  try {
    const userId = req.user.id;
    let profile = get('SELECT * FROM external_profiles WHERE user_id = ?', [userId]);
    if (!profile) {
      run('INSERT INTO external_profiles (user_id) VALUES (?)', [userId]);
      profile = get('SELECT * FROM external_profiles WHERE user_id = ?', [userId]);
    }
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/external', (req, res) => {
  try {
    const userId = req.user.id;
    const { github_username, leetcode_username, gfg_username, codeforces_username, portfolio_url, linkedin_url } = req.body;
    run(
      `UPDATE external_profiles
       SET github_username = ?, leetcode_username = ?, gfg_username = ?, codeforces_username = ?,
           portfolio_url = ?, linkedin_url = ?, last_synced_at = CURRENT_TIMESTAMP
       WHERE user_id = ?`,
      [github_username, leetcode_username, gfg_username, codeforces_username, portfolio_url, linkedin_url, userId]
    );
    const updated = get('SELECT * FROM external_profiles WHERE user_id = ?', [userId]);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Real GitHub sync
router.post('/external/sync-github', async (req, res) => {
  try {
    const userId = req.user.id;
    const current = get('SELECT * FROM external_profiles WHERE user_id = ?', [userId]);
    const ghUser = (req.body?.github_username ?? current?.github_username ?? '').trim();

    if (!ghUser) {
      return res.status(400).json({ error: 'Please enter and save a GitHub username first.' });
    }

    const [uRes, rRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(ghUser)}`, {
        headers: { 'User-Agent': 'Placement-Prep-Tracker' },
        signal: AbortSignal.timeout(6000)
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(ghUser)}/repos?per_page=100`, {
        headers: { 'User-Agent': 'Placement-Prep-Tracker' },
        signal: AbortSignal.timeout(6000)
      })
    ]);

    if (!uRes.ok) {
      return res.status(404).json({ error: `GitHub user "${ghUser}" not found.` });
    }

    const uJson = await uRes.json();
    const newRepos = uJson.public_repos ?? 0;
    let newStars = 0;
    if (rRes.ok) {
      const repos = await rRes.json();
      if (Array.isArray(repos)) {
        newStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
      }
    }

    run(
      `UPDATE external_profiles
       SET github_username = ?, github_repos_count = ?, github_stars_count = ?, last_synced_at = CURRENT_TIMESTAMP
       WHERE user_id = ?`,
      [ghUser, newRepos, newStars, userId]
    );
    const updated = get('SELECT * FROM external_profiles WHERE user_id = ?', [userId]);
    res.json({ message: `GitHub synced for @${ghUser}!`, profile: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
