import { Router } from 'express';
import crypto from 'node:crypto';
import { all, get, run } from '../db/database.js';

const router = Router();

// Feature 6: DSA topic tracker
router.get('/topics', (req, res) => {
  try {
    const userId = req.user.id;
    const topics = all('SELECT * FROM dsa_topics WHERE user_id = ? ORDER BY order_index, id', [userId]);
    res.json(topics);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/topics', (req, res) => {
  try {
    const userId = req.user.id;
    const { topic_name, target_problems, solved_problems, mastery_level } = req.body;
    const result = run(
      `INSERT INTO dsa_topics (user_id, topic_name, target_problems, solved_problems, mastery_level)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, topic_name, target_problems || 30, solved_problems || 0, mastery_level || 'Beginner']
    );
    const item = get('SELECT * FROM dsa_topics WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/topics/:id', (req, res) => {
  try {
    const userId = req.user.id;
    const { target_problems, solved_problems, mastery_level } = req.body;
    run(
      `UPDATE dsa_topics
       SET target_problems = COALESCE(?, target_problems),
           solved_problems = COALESCE(?, solved_problems),
           mastery_level = COALESCE(?, mastery_level),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND user_id = ?`,
      [target_problems, solved_problems, mastery_level, req.params.id, userId]
    );
    const item = get('SELECT * FROM dsa_topics WHERE id = ?', [req.params.id]);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/topics/:id', (req, res) => {
  try {
    const userId = req.user.id;
    run('DELETE FROM dsa_topics WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 7: Problem difficulty tracking
router.get('/difficulty-stats', (req, res) => {
  try {
    const userId = req.user.id;
    const stats = all(
      `SELECT difficulty, COUNT(*) as count, AVG(time_spent_minutes) as avgTime
       FROM coding_questions
       WHERE user_id = ?
       GROUP BY difficulty`,
      [userId]
    );

    const counts = { Easy: 0, Medium: 0, Hard: 0 };
    stats.forEach(s => {
      if (counts[s.difficulty] !== undefined) counts[s.difficulty] = s.count;
    });

    const totalSolved = counts.Easy + counts.Medium + counts.Hard;
    res.json({
      breakdown: counts,
      totalSolved,
      targets: { Easy: 80, Medium: 180, Hard: 60 },
      ratios: {
        easyPct: totalSolved ? Math.round((counts.Easy / totalSolved) * 100) : 0,
        mediumPct: totalSolved ? Math.round((counts.Medium / totalSolved) * 100) : 0,
        hardPct: totalSolved ? Math.round((counts.Hard / totalSolved) * 100) : 0
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 8: Coding-question history
router.get('/questions', (req, res) => {
  try {
    const userId = req.user.id;
    const { topic, difficulty, search, revisionOnly } = req.query;

    let sql = 'SELECT * FROM coding_questions WHERE user_id = ?';
    const params = [userId];

    if (topic) {
      sql += ' AND topic = ?';
      params.push(topic);
    }
    if (difficulty) {
      sql += ' AND difficulty = ?';
      params.push(difficulty);
    }
    if (revisionOnly === 'true') {
      sql += ' AND is_revision_flagged = 1';
    }
    if (search) {
      sql += ' AND (title LIKE ? OR notes LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY solved_date DESC, id DESC';
    const questions = all(sql, params);
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/questions', (req, res) => {
  try {
    const userId = req.user.id;
    const { title, platform, difficulty, topic, problem_url, solution_code, notes, time_spent_minutes, is_revision_flagged, solved_date } = req.body;

    if (!title || !topic) {
      return res.status(400).json({ error: 'Title and Topic are required' });
    }

    const result = run(
      `INSERT INTO coding_questions (
        user_id, title, platform, difficulty, topic, problem_url, solution_code, notes,
        time_spent_minutes, is_revision_flagged, solved_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        title,
        platform || 'LeetCode',
        difficulty || 'Medium',
        topic,
        problem_url || '',
        solution_code || '',
        notes || '',
        time_spent_minutes || 25,
        is_revision_flagged ? 1 : 0,
        solved_date || new Date().toISOString().split('T')[0]
      ]
    );

    // Increment solved problems in matching dsa_topic
    run('UPDATE dsa_topics SET solved_problems = solved_problems + 1 WHERE user_id = ? AND topic_name LIKE ?', [userId, `%${topic.split(' ')[0]}%`]);

    const item = get('SELECT * FROM coding_questions WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/questions/:id', (req, res) => {
  try {
    const userId = req.user.id;
    const { title, platform, difficulty, topic, notes, solution_code, is_revision_flagged } = req.body;
    run(
      `UPDATE coding_questions
       SET title = COALESCE(?, title),
           platform = COALESCE(?, platform),
           difficulty = COALESCE(?, difficulty),
           topic = COALESCE(?, topic),
           notes = COALESCE(?, notes),
           solution_code = COALESCE(?, solution_code),
           is_revision_flagged = COALESCE(?, is_revision_flagged)
       WHERE id = ? AND user_id = ?`,
      [title, platform, difficulty, topic, notes, solution_code, is_revision_flagged !== undefined ? (is_revision_flagged ? 1 : 0) : null, req.params.id, userId]
    );
    const item = get('SELECT * FROM coding_questions WHERE id = ?', [req.params.id]);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/questions/:id', (req, res) => {
  try {
    const userId = req.user.id;
    run('DELETE FROM coding_questions WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const TAG_TO_TOPIC = [
  ['linked-list', 'Linked Lists'],
  ['dynamic-programming', 'Dynamic Programming (1D, 2D)'],
  ['tree', 'Trees & BST'],
  ['binary-tree', 'Trees & BST'],
  ['binary-search-tree', 'Trees & BST'],
  ['graph', 'Graphs (BFS, DFS, Dijkstra)'],
  ['breadth-first-search', 'Graphs (BFS, DFS, Dijkstra)'],
  ['depth-first-search', 'Graphs (BFS, DFS, Dijkstra)'],
  ['backtracking', 'Recursion & Backtracking'],
  ['recursion', 'Recursion & Backtracking'],
  ['sliding-window', 'Sliding Window & Hashing'],
  ['hash-table', 'Sliding Window & Hashing'],
  ['stack', 'Stacks & Queues'],
  ['queue', 'Stacks & Queues'],
  ['heap-priority-queue', 'Heaps & Priority Queues'],
  ['greedy', 'Greedy Algorithms'],
  ['trie', 'Tries & Bit Manipulation'],
  ['bit-manipulation', 'Tries & Bit Manipulation'],
  ['two-pointers', 'Strings & Two Pointers'],
  ['string', 'Strings & Two Pointers'],
  ['array', 'Arrays & Vectors']
];

function mapTagsToSyllabusTopic(topicTags = []) {
  const slugs = new Set(topicTags.map((t) => t.slug));
  for (const [slug, topicName] of TAG_TO_TOPIC) {
    if (slugs.has(slug)) return topicName;
  }
  return topicTags[0]?.name || 'Arrays & Vectors';
}

async function syncLeetCodeRecentHistory(userId, username) {
  let added = 0;
  try {
    const recRes = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Referer': 'https://leetcode.com' },
      signal: AbortSignal.timeout(6000),
      body: JSON.stringify({
        query: `query recentAc($username: String!, $limit: Int!) {
          recentAcSubmissionList(username: $username, limit: $limit) {
            id title titleSlug timestamp
          }
        }`,
        variables: { username, limit: 15 }
      })
    });
    const recJson = await recRes.json();
    const list = recJson?.data?.recentAcSubmissionList;
    if (!Array.isArray(list) || list.length === 0) return 0;

    // Deduplicate by titleSlug (keep latest AC per problem)
    const seenSlugs = new Set();
    const uniqueSubs = [];
    for (const item of list) {
      if (item.titleSlug && !seenSlugs.has(item.titleSlug)) {
        seenSlugs.add(item.titleSlug);
        uniqueSubs.push(item);
      }
    }

    for (const sub of uniqueSubs) {
      const problemUrl = `https://leetcode.com/problems/${sub.titleSlug}/`;
      const solvedDate = new Date(Number(sub.timestamp) * 1000).toISOString().split('T')[0];

      const exists = get(
        'SELECT id FROM coding_questions WHERE user_id = ? AND (problem_url = ? OR (title = ? AND platform = ?))',
        [userId, problemUrl, sub.title, 'LeetCode']
      );
      if (exists) continue;

      let difficulty = 'Medium';
      let topic = 'Arrays & Vectors';
      let tagNames = '';
      try {
        const qRes = await fetch('https://leetcode.com/graphql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Referer': 'https://leetcode.com' },
          signal: AbortSignal.timeout(4000),
          body: JSON.stringify({
            query: `query qInfo($titleSlug: String!) {
              question(titleSlug: $titleSlug) {
                difficulty
                topicTags { name slug }
              }
            }`,
            variables: { titleSlug: sub.titleSlug }
          })
        });
        const qJson = await qRes.json();
        const q = qJson?.data?.question;
        if (q) {
          difficulty = q.difficulty || 'Medium';
          const tags = Array.isArray(q.topicTags) ? q.topicTags : [];
          topic = mapTagsToSyllabusTopic(tags);
          if (tags.length > 0) {
            tagNames = `Topics: ${tags.map((t) => t.name).join(', ')}`;
          }
        }
      } catch {}

      run(
        `INSERT INTO coding_questions (
          user_id, title, platform, difficulty, topic, problem_url, notes, time_spent_minutes, solved_date
        ) VALUES (?, ?, 'LeetCode', ?, ?, ?, ?, 25, ?)`,
        [userId, sub.title, difficulty, topic, problemUrl, tagNames, solvedDate]
      );

      // Update daily activity log for streak/heatmap
      const act = get('SELECT id FROM daily_activity_logs WHERE user_id = ? AND activity_date = ?', [userId, solvedDate]);
      if (act) {
        run('UPDATE daily_activity_logs SET problems_solved_count = problems_solved_count + 1, minutes_studied = minutes_studied + 25 WHERE id = ?', [act.id]);
      } else {
        run(
          'INSERT INTO daily_activity_logs (user_id, activity_date, problems_solved_count, minutes_studied, notes) VALUES (?, ?, 1, 25, ?)',
          [userId, solvedDate, `Synced from LeetCode (${sub.title})`]
        );
      }

      added++;
    }
  } catch {}
  return added;
}

function ensureExternalProfile(userId) {
  let ext = get('SELECT * FROM external_profiles WHERE user_id = ?', [userId]);
  if (!ext) {
    const code = `PPT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    run('INSERT INTO external_profiles (user_id, verification_code) VALUES (?, ?)', [userId, code]);
    ext = get('SELECT * FROM external_profiles WHERE user_id = ?', [userId]);
  } else if (!ext.verification_code) {
    const code = `PPT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    run('UPDATE external_profiles SET verification_code = ? WHERE user_id = ?', [code, userId]);
    ext.verification_code = code;
  }
  return ext;
}

// Feature 9: LeetCode / GFG / Codeforces / GitHub integration
router.get('/platforms', (req, res) => {
  try {
    const userId = req.user.id;
    const ext = ensureExternalProfile(userId);
    res.json({
      verificationCode: ext.verification_code,
      leetcode: {
        verified: Boolean(ext.leetcode_verified),
        username: ext.leetcode_username || '',
        solvedCount: ext.leetcode_solved_count ?? 0,
        rating: ext.leetcode_rating ?? 0,
        badge: ext.leetcode_rating >= 1850 ? 'Knight' : ext.leetcode_rating >= 1600 ? 'Active' : ''
      },
      gfg: {
        verified: Boolean(ext.gfg_verified),
        username: ext.gfg_username || '',
        solvedCount: ext.gfg_solved_count ?? 0,
        score: ext.gfg_solved_count ? ext.gfg_solved_count * 3 : 0
      },
      codeforces: {
        verified: Boolean(ext.codeforces_verified),
        username: ext.codeforces_username || '',
        rating: ext.codeforces_rating ?? 0,
        rank: ext.codeforces_rating >= 1600 ? 'Expert' : ext.codeforces_rating >= 1400 ? 'Specialist' : ext.codeforces_rating >= 1200 ? 'Pupil' : ext.codeforces_rating > 0 ? 'Newbie' : 'Unrated'
      },
      github: {
        verified: Boolean(ext.github_verified),
        username: ext.github_username || '',
        repos: ext.github_repos_count ?? 0,
        stars: ext.github_stars_count ?? 0,
        commits: ext.github_commits_count ?? 0
      },
      lastSyncedAt: ext.last_synced_at
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/sync-platforms', async (req, res) => {
  try {
    const userId = req.user.id;
    const current = ensureExternalProfile(userId);
    const verifyCode = current.verification_code;

    const targetPlatform = req.body?.platform || null; // optional: 'leetcode' | 'codeforces' | 'gfg' | 'github'
    const shouldCheck = (p) => !targetPlatform || targetPlatform === p;
    const hasCode = (text) => Boolean(text && verifyCode && text.toUpperCase().includes(verifyCode.toUpperCase()));

    let lcUser = current.leetcode_username || '';
    let lcVerified = current.leetcode_verified ? 1 : 0;
    let lcSolved = current.leetcode_solved_count ?? 0;
    let lcRating = current.leetcode_rating ?? 0;
    let lcTopicStats = current.leetcode_topic_stats || null;
    let historyAdded = 0;

    let cfUser = current.codeforces_username || '';
    let cfVerified = current.codeforces_verified ? 1 : 0;
    let cfRating = current.codeforces_rating ?? 0;

    let gfgUser = current.gfg_username || '';
    let gfgVerified = current.gfg_verified ? 1 : 0;
    let gfgSolved = current.gfg_solved_count ?? 0;

    let ghUser = current.github_username || '';
    let ghVerified = current.github_verified ? 1 : 0;
    let ghRepos = current.github_repos_count ?? 0;
    let ghStars = current.github_stars_count ?? 0;

    const status = {};

    // 1. Verify & Sync LeetCode
    if (shouldCheck('leetcode')) {
      const candidate = (req.body?.leetcode_username ?? current.leetcode_username ?? '').trim();
      if (candidate) {
        const needsVerify = !lcVerified || candidate !== lcUser;
        try {
          const lcRes = await fetch('https://leetcode.com/graphql', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Referer': 'https://leetcode.com' },
            signal: AbortSignal.timeout(6000),
            body: JSON.stringify({
              query: `query userStats($username: String!) {
                matchedUser(username: $username) {
                  profile { aboutMe realName }
                  submitStatsGlobal { acSubmissionNum { difficulty count } }
                  tagProblemCounts {
                    advanced { tagSlug problemsSolved }
                    intermediate { tagSlug problemsSolved }
                    fundamental { tagSlug problemsSolved }
                  }
                }
                userContestRanking(username: $username) { rating }
              }`,
              variables: { username: candidate }
            })
          });
          const lcJson = await lcRes.json();
          const matched = lcJson?.data?.matchedUser;
          const acList = matched?.submitStatsGlobal?.acSubmissionNum;
          if (Array.isArray(acList)) {
            const bioText = `${matched?.profile?.aboutMe || ''} ${matched?.profile?.realName || ''}`;
            if (needsVerify && !hasCode(bioText)) {
              status.leetcode = 'code_not_found';
            } else {
              const allRow = acList.find(r => r.difficulty === 'All');
              lcUser = candidate;
              lcVerified = 1;
              lcSolved = allRow ? allRow.count : 0;
              lcRating = Math.round(lcJson?.data?.userContestRanking?.rating || 0);
              const tpc = matched?.tagProblemCounts;
              if (tpc) {
                const tagMap = {};
                for (const group of [tpc.fundamental, tpc.intermediate, tpc.advanced]) {
                  if (Array.isArray(group)) {
                    for (const item of group) {
                      tagMap[item.tagSlug] = item.problemsSolved || 0;
                    }
                  }
                }
                lcTopicStats = JSON.stringify(tagMap);
              }
              historyAdded = await syncLeetCodeRecentHistory(userId, candidate);
              status.leetcode = 'synced';
            }
          } else {
            status.leetcode = 'not_found';
          }
        } catch {
          status.leetcode = 'error';
        }
      } else if (req.body?.leetcode_username === '') {
        lcUser = ''; lcVerified = 0; lcSolved = 0; lcRating = 0;
      }
    }

    // 2. Verify & Sync Codeforces
    if (shouldCheck('codeforces')) {
      const candidate = (req.body?.codeforces_username ?? current.codeforces_username ?? '').trim();
      if (candidate) {
        const needsVerify = !cfVerified || candidate !== cfUser;
        try {
          const cfRes = await fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(candidate)}`, {
            signal: AbortSignal.timeout(6000)
          });
          const cfJson = await cfRes.json();
          if (cfJson?.status === 'OK' && cfJson.result?.[0]) {
            const u = cfJson.result[0];
            const bioText = `${u.organization || ''} ${u.firstName || ''} ${u.lastName || ''}`;
            if (needsVerify && !hasCode(bioText)) {
              status.codeforces = 'code_not_found';
            } else {
              cfUser = candidate;
              cfVerified = 1;
              cfRating = u.rating ?? 0;
              status.codeforces = 'synced';
            }
          } else {
            status.codeforces = 'not_found';
          }
        } catch {
          status.codeforces = 'error';
        }
      } else if (req.body?.codeforces_username === '') {
        cfUser = ''; cfVerified = 0; cfRating = 0;
      }
    }

    // 3. Verify & Sync GitHub
    if (shouldCheck('github')) {
      const candidate = (req.body?.github_username ?? current.github_username ?? '').trim();
      if (candidate) {
        const needsVerify = !ghVerified || candidate !== ghUser;
        try {
          const [uRes, rRes] = await Promise.all([
            fetch(`https://api.github.com/users/${encodeURIComponent(candidate)}`, {
              headers: { 'User-Agent': 'Placement-Prep-Tracker' },
              signal: AbortSignal.timeout(6000)
            }),
            fetch(`https://api.github.com/users/${encodeURIComponent(candidate)}/repos?per_page=100`, {
              headers: { 'User-Agent': 'Placement-Prep-Tracker' },
              signal: AbortSignal.timeout(6000)
            })
          ]);
          if (uRes.ok) {
            const uJson = await uRes.json();
            const bioText = `${uJson.bio || ''} ${uJson.name || ''}`;
            if (needsVerify && !hasCode(bioText)) {
              status.github = 'code_not_found';
            } else {
              ghUser = candidate;
              ghVerified = 1;
              ghRepos = uJson.public_repos ?? 0;
              ghStars = 0;
              if (rRes.ok) {
                const repos = await rRes.json();
                if (Array.isArray(repos)) {
                  ghStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
                }
              }
              status.github = 'synced';
            }
          } else {
            status.github = 'not_found';
          }
        } catch {
          status.github = 'error';
        }
      } else if (req.body?.github_username === '') {
        ghUser = ''; ghVerified = 0; ghRepos = 0; ghStars = 0;
      }
    }

    // 4. Verify & Sync GeeksforGeeks
    if (shouldCheck('gfg')) {
      const candidate = (req.body?.gfg_username ?? current.gfg_username ?? '').trim();
      if (candidate) {
        const needsVerify = !gfgVerified || candidate !== gfgUser;
        try {
          const gfgRes = await fetch(`https://authapi.geeksforgeeks.org/api-get/user-profile-info/?handle=${encodeURIComponent(candidate)}`, {
            signal: AbortSignal.timeout(6000)
          });
          if (gfgRes.ok) {
            const gfgJson = await gfgRes.json();
            if (gfgJson?.data?.name) {
              const d = gfgJson.data;
              const bioText = `${d.name || ''} ${d.designation || ''} ${d.organization_name || ''} ${d.institute_name || ''}`;
              if (needsVerify && !hasCode(bioText)) {
                status.gfg = 'code_not_found';
              } else {
                gfgUser = candidate;
                gfgVerified = 1;
                gfgSolved = Number(d.total_problems_solved) || 0;
                status.gfg = 'synced';
              }
            } else {
              status.gfg = 'not_found';
            }
          } else {
            status.gfg = 'not_found';
          }
        } catch {
          status.gfg = 'error';
        }
      } else if (req.body?.gfg_username === '') {
        gfgUser = ''; gfgVerified = 0; gfgSolved = 0;
      }
    }

    run(
      `UPDATE external_profiles
       SET leetcode_username = ?, codeforces_username = ?, gfg_username = ?, github_username = ?,
           leetcode_verified = ?, codeforces_verified = ?, gfg_verified = ?, github_verified = ?,
           leetcode_solved_count = ?, leetcode_rating = ?, codeforces_rating = ?, gfg_solved_count = ?,
           github_repos_count = ?, github_stars_count = ?, leetcode_topic_stats = ?, last_synced_at = CURRENT_TIMESTAMP
       WHERE user_id = ?`,
      [
        lcUser, cfUser, gfgUser, ghUser,
        lcVerified, cfVerified, gfgVerified, ghVerified,
        lcSolved, lcRating, cfRating, gfgSolved,
        ghRepos, ghStars, lcTopicStats, userId
      ]
    );

    res.json({
      message: 'Verification complete.',
      verificationCode: verifyCode,
      status,
      historyAdded,
      leetcodeSolved: lcSolved,
      leetcodeRating: lcRating,
      codeforcesRating: cfRating,
      gfgSolved,
      githubRepos: ghRepos,
      githubStars: ghStars
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 10: Contest-performance tracking
router.get('/contests', (req, res) => {
  try {
    const userId = req.user.id;
    const contests = all('SELECT * FROM contests WHERE user_id = ? ORDER BY contest_date DESC', [userId]);
    res.json(contests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/contests', (req, res) => {
  try {
    const userId = req.user.id;
    const { contest_name, platform, contest_date, rank, rating_change, new_rating, problems_solved, total_problems, notes } = req.body;
    const result = run(
      `INSERT INTO contests (
        user_id, contest_name, platform, contest_date, rank, rating_change, new_rating, problems_solved, total_problems, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId, contest_name, platform || 'LeetCode',
        contest_date || new Date().toISOString().split('T')[0],
        rank || 0, rating_change || 0, new_rating || 1600,
        problems_solved || 0, total_problems || 4, notes || ''
      ]
    );
    const item = get('SELECT * FROM contests WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/contests/:id', (req, res) => {
  try {
    const userId = req.user.id;
    run('DELETE FROM contests WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
