import { Router } from 'express';
import { all, get, run } from '../db/database.js';

const router = Router();

const TOPIC_TAG_MAP = [
  ['arrays', ['array']],
  ['strings', ['string', 'two-pointers']],
  ['linked lists', ['linked-list']],
  ['stacks & queues', ['stack', 'queue']],
  ['trees', ['tree', 'binary-tree', 'binary-search-tree']],
  ['graphs', ['graph', 'breadth-first-search', 'depth-first-search']],
  ['dynamic programming', ['dynamic-programming']],
  ['recursion', ['recursion', 'backtracking']],
  ['sliding window', ['sliding-window', 'hash-table']],
  ['greedy', ['greedy']],
  ['tries', ['trie', 'bit-manipulation']],
  ['heaps', ['heap-priority-queue']]
];

function getLeetCodeSolvedForTopic(topicName, tagMap) {
  if (!tagMap) return 0;
  const lower = topicName.toLowerCase();
  for (const [key, slugs] of TOPIC_TAG_MAP) {
    if (lower.includes(key)) {
      return Math.max(...slugs.map((s) => tagMap[s] || 0));
    }
  }
  return 0;
}

// Feature 11: Topic-wise weak-area analysis
router.get('/weak-areas', async (req, res) => {
  try {
    const userId = req.user.id;
    const topics = all('SELECT * FROM dsa_topics WHERE user_id = ?', [userId]);
    const ext = get('SELECT leetcode_verified, leetcode_username, leetcode_topic_stats FROM external_profiles WHERE user_id = ?', [userId]);

    let tagMap = null;
    if (ext?.leetcode_verified && ext?.leetcode_username) {
      if (ext.leetcode_topic_stats) {
        try { tagMap = JSON.parse(ext.leetcode_topic_stats); } catch {}
      }
      if (!tagMap) {
        try {
          const lcRes = await fetch('https://leetcode.com/graphql', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Referer': 'https://leetcode.com' },
            signal: AbortSignal.timeout(4000),
            body: JSON.stringify({
              query: `query tagStats($username: String!) {
                matchedUser(username: $username) {
                  tagProblemCounts {
                    advanced { tagSlug problemsSolved }
                    intermediate { tagSlug problemsSolved }
                    fundamental { tagSlug problemsSolved }
                  }
                }
              }`,
              variables: { username: ext.leetcode_username }
            })
          });
          const lcJson = await lcRes.json();
          const tpc = lcJson?.data?.matchedUser?.tagProblemCounts;
          if (tpc) {
            tagMap = {};
            for (const group of [tpc.fundamental, tpc.intermediate, tpc.advanced]) {
              if (Array.isArray(group)) {
                for (const item of group) tagMap[item.tagSlug] = item.problemsSolved || 0;
              }
            }
            run('UPDATE external_profiles SET leetcode_topic_stats = ? WHERE user_id = ?', [JSON.stringify(tagMap), userId]);
          }
        } catch {}
      }
    }

    // Analyze topics with lower completion ratio or marked 'Beginner' or flagged for revision
    const analysis = topics.map(t => {
      const leetcodeSolved = getLeetCodeSolvedForTopic(t.topic_name, tagMap);
      const effectiveSolved = Math.max(t.solved_problems, leetcodeSolved);
      const completionRatio = t.target_problems > 0 ? (effectiveSolved / t.target_problems) : 0;
      const revisionCountRow = get(
        'SELECT COUNT(*) as revCnt FROM coding_questions WHERE user_id = ? AND topic LIKE ? AND is_revision_flagged = 1',
        [userId, `%${t.topic_name.split(' ')[0]}%`]
      );
      const revisionCount = revisionCountRow?.revCnt || 0;

      let weaknessScore = 100 - Math.min(100, Math.round(completionRatio * 100));
      if (!tagMap && t.mastery_level === 'Beginner') weaknessScore += 25;
      if (!tagMap && t.mastery_level === 'Intermediate') weaknessScore += 10;
      if (revisionCount > 0) weaknessScore += revisionCount * 5;

      weaknessScore = Math.min(100, Math.max(0, weaknessScore));

      let recommendation = 'Proficient';
      let status = 'Strong';
      if (weaknessScore >= 55) {
        status = 'Critical Weakness';
        recommendation = `Solve 8+ medium/hard problems and revise core patterns in ${t.topic_name}`;
      } else if (weaknessScore >= 35) {
        status = 'Needs Practice';
        recommendation = `Target 4 more problems to solidify edge cases`;
      }

      return {
        topic: t.topic_name,
        target: t.target_problems,
        solved: effectiveSolved,
        leetcodeSolved,
        completionPercent: Math.round(completionRatio * 100),
        masteryLevel: t.mastery_level,
        revisionCount,
        weaknessScore,
        status,
        recommendation
      };
    }).sort((a, b) => b.weaknessScore - a.weaknessScore);

    res.json(analysis);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 12: Progress dashboard
router.get('/dashboard-summary', (req, res) => {
  try {
    const userId = req.user.id;

    const totalSolvedRow = get('SELECT COUNT(*) as cnt FROM coding_questions WHERE user_id = ?', [userId]);
    const dsaTopics = all('SELECT target_problems, solved_problems FROM dsa_topics WHERE user_id = ?', [userId]);
    const totalDsaTarget = dsaTopics.reduce((sum, t) => sum + t.target_problems, 0) || 350;
    const totalDsaSolved = dsaTopics.reduce((sum, t) => sum + t.solved_problems, 0) || (totalSolvedRow?.cnt || 0);

    const appsCountRow = get('SELECT COUNT(*) as total FROM applications WHERE user_id = ?', [userId]);
    const appsOffersRow = get("SELECT COUNT(*) as offers FROM applications WHERE user_id = ? AND status = 'Offered'", [userId]);
    const appsInterviewRow = get("SELECT COUNT(*) as inInterview FROM applications WHERE user_id = ? AND status IN ('Technical Round', 'HR Round', 'OA Scheduled')", [userId]);

    const upcomingDeadlines = all(
      `SELECT company_name, role, deadline_date, oa_date, interview_date, status
       FROM applications
       WHERE user_id = ? AND (deadline_date >= CURRENT_DATE OR oa_date >= CURRENT_DATE OR interview_date >= CURRENT_DATE)
       ORDER BY COALESCE(interview_date, oa_date, deadline_date) ASC
       LIMIT 5`,
      [userId]
    );

    const recentActivity = all(
      'SELECT title, platform, difficulty, topic, solved_date FROM coding_questions WHERE user_id = ? ORDER BY solved_date DESC, id DESC LIMIT 5',
      [userId]
    );

    const ext = get('SELECT * FROM external_profiles WHERE user_id = ?', [userId]) || {};
    const academic = get('SELECT cgpa, active_backlogs FROM academic_records WHERE user_id = ?', [userId]) || {};

    // Calculate current & longest streak
    const activityDays = all(
      'SELECT activity_date FROM daily_activity_logs WHERE user_id = ? AND problems_solved_count > 0 ORDER BY activity_date DESC',
      [userId]
    );
    let currentStreak = 0;
    let longestStreak = 0;
    if (activityDays.length > 0) {
      const dateSet = new Set(activityDays.map(d => d.activity_date));
      const today = new Date();
      for (let i = 0; i < 365; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const ds = d.toISOString().split('T')[0];
        if (dateSet.has(ds)) currentStreak++;
        else if (i > 0) break;
      }
      const sorted = [...dateSet].sort();
      let runLen = 1;
      longestStreak = 1;
      for (let i = 1; i < sorted.length; i++) {
        const diff = (new Date(sorted[i]) - new Date(sorted[i - 1])) / 86400000;
        runLen = diff === 1 ? runLen + 1 : 1;
        if (runLen > longestStreak) longestStreak = runLen;
      }
    }

    res.json({
      totalDsaSolved,
      totalDsaTarget,
      dsaProgressPercent: totalDsaTarget > 0 ? Math.round((totalDsaSolved / totalDsaTarget) * 100) : 0,
      totalApplications: appsCountRow?.total || 0,
      offersSecured: appsOffersRow?.offers || 0,
      activeInterviews: appsInterviewRow?.inInterview || 0,
      currentStreak,
      longestStreak,
      cgpa: academic.cgpa ?? 0,
      leetcodeRating: ext.leetcode_rating ?? 0,
      upcomingDeadlines,
      recentActivity
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 13: Goal setting & milestones
router.get('/goals', (req, res) => {
  try {
    const userId = req.user.id;
    const goals = all('SELECT * FROM goals_milestones WHERE user_id = ? ORDER BY is_completed, deadline ASC', [userId]);
    res.json(goals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/goals', (req, res) => {
  try {
    const userId = req.user.id;
    const { title, category, target_count, current_count, deadline } = req.body;
    const result = run(
      `INSERT INTO goals_milestones (user_id, title, category, target_count, current_count, deadline, is_completed)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, title, category || 'DSA', target_count || 10, current_count || 0, deadline || null, current_count >= target_count ? 1 : 0]
    );
    const item = get('SELECT * FROM goals_milestones WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/goals/:id', (req, res) => {
  try {
    const userId = req.user.id;
    const { title, current_count, target_count, is_completed } = req.body;
    run(
      `UPDATE goals_milestones
       SET title = COALESCE(?, title),
           current_count = COALESCE(?, current_count),
           target_count = COALESCE(?, target_count),
           is_completed = COALESCE(?, is_completed)
       WHERE id = ? AND user_id = ?`,
      [title, current_count, target_count, is_completed !== undefined ? (is_completed ? 1 : 0) : null, req.params.id, userId]
    );
    const item = get('SELECT * FROM goals_milestones WHERE id = ?', [req.params.id]);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/goals/:id', (req, res) => {
  try {
    const userId = req.user.id;
    run('DELETE FROM goals_milestones WHERE id = ? AND user_id = ?', [req.params.id, userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 14: Streak / consistency tracking (Heatmap Calendar)
router.get('/streak-heatmap', (req, res) => {
  try {
    const userId = req.user.id;
    // Get activity logs
    const logs = all('SELECT activity_date, problems_solved_count, minutes_studied FROM daily_activity_logs WHERE user_id = ?', [userId]);

    const logMap = {};
    logs.forEach(l => {
      logMap[l.activity_date] = l;
    });

    // Generate past 90 days of heatmap cells
    const calendarDays = [];
    const today = new Date();
    for (let i = 89; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const entry = logMap[dateStr];
      const count = entry ? entry.problems_solved_count : 0;
      const mins = entry ? entry.minutes_studied : 0;

      let level = 0;
      if (count >= 5) level = 4;
      else if (count >= 3) level = 3;
      else if (count >= 2) level = 2;
      else if (count >= 1) level = 1;

      calendarDays.push({
        date: dateStr,
        count,
        minutes: mins,
        level
      });
    }

    let currentStreak = 0;
    for (let i = calendarDays.length - 1; i >= 0; i--) {
      if (calendarDays[i].count > 0) currentStreak++;
      else if (i < calendarDays.length - 1) break;
    }
    let longestStreak = 0;
    let runLen = 0;
    for (const day of calendarDays) {
      if (day.count > 0) {
        runLen++;
        if (runLen > longestStreak) longestStreak = runLen;
      } else {
        runLen = 0;
      }
    }

    res.json({
      days: calendarDays,
      currentStreak,
      longestStreak,
      totalActiveDays: calendarDays.filter(d => d.count > 0).length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/log-daily-activity', (req, res) => {
  try {
    const userId = req.user.id;
    const { activity_date, problems_solved_count, minutes_studied, notes } = req.body;
    const dateStr = activity_date || new Date().toISOString().split('T')[0];

    const existing = get('SELECT id FROM daily_activity_logs WHERE user_id = ? AND activity_date = ?', [userId, dateStr]);
    if (existing) {
      run(
        `UPDATE daily_activity_logs
         SET problems_solved_count = problems_solved_count + ?,
             minutes_studied = minutes_studied + ?,
             notes = COALESCE(?, notes)
         WHERE id = ?`,
        [problems_solved_count || 1, minutes_studied || 30, notes, existing.id]
      );
    } else {
      run(
        `INSERT INTO daily_activity_logs (user_id, activity_date, problems_solved_count, minutes_studied, notes)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, dateStr, problems_solved_count || 1, minutes_studied || 30, notes || '']
      );
    }

    res.json({ message: 'Daily activity logged successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 15: Weekly / monthly reports
router.get('/monthly-report', (req, res) => {
  try {
    const userId = req.user.id;
    const user = get('SELECT full_name, roll_number, college, branch, target_role FROM users WHERE id = ?', [userId]);
    const academic = get('SELECT cgpa FROM academic_records WHERE user_id = ?', [userId]);

    const solvedMonthRow = get(
      `SELECT COUNT(*) as solvedCount, SUM(time_spent_minutes) as totalMins
       FROM coding_questions
       WHERE user_id = ? AND solved_date >= date('now', '-30 days')`,
      [userId]
    );

    const difficultyBreakdown = all(
      `SELECT difficulty, COUNT(*) as cnt
       FROM coding_questions
       WHERE user_id = ? AND solved_date >= date('now', '-30 days')
       GROUP BY difficulty`,
      [userId]
    );

    const mockStats = get(
      `SELECT COUNT(*) as mockCount, AVG(rating_out_of_10) as avgRating
       FROM mock_interviews
       WHERE user_id = ?`,
      [userId]
    );

    const appsStats = all(
      'SELECT status, COUNT(*) as count FROM applications WHERE user_id = ? GROUP BY status',
      [userId]
    );

    const ext = get('SELECT * FROM external_profiles WHERE user_id = ?', [userId]) || {};
    const lcSolved = ext.leetcode_verified ? (ext.leetcode_solved_count ?? 0) : 0;
    const gfgSolved = ext.gfg_verified ? (ext.gfg_solved_count ?? 0) : 0;
    const cfRating = ext.codeforces_verified ? (ext.codeforces_rating ?? 0) : 0;
    const ghRepos = ext.github_verified ? (ext.github_repos_count ?? 0) : 0;
    const totalPlatformSolved = lcSolved + gfgSolved;

    let overallVerdict = 'Getting Started — Verify your coding profiles and log daily problems to build momentum.';
    if (totalPlatformSolved >= 250 || cfRating >= 1400) {
      overallVerdict = 'High Placement Readiness — Strong coding profile for Super Dream & Tier-1 Drives.';
    } else if (totalPlatformSolved >= 100 || (solvedMonthRow?.solvedCount || 0) >= 15) {
      overallVerdict = 'On Track — Keep building DSA consistency and logging mock interviews.';
    }

    res.json({
      student: {
        name: user.full_name,
        rollNumber: user.roll_number,
        branch: user.branch,
        college: user.college,
        cgpa: academic?.cgpa ?? 0,
        targetRole: user.target_role
      },
      reportPeriod: 'Last 30 Days (Placement Sprint Review)',
      generatedDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      metrics: {
        problemsSolvedInPeriod: solvedMonthRow?.solvedCount || 0,
        totalHoursStudied: Number(((solvedMonthRow?.totalMins || 0) / 60).toFixed(1)),
        mockInterviewsCompleted: mockStats?.mockCount || 0,
        averageMockRating: mockStats?.avgRating ? Number(mockStats.avgRating.toFixed(1)) : 0,
        difficultyBreakdown,
        applicationStatusBreakdown: appsStats,
        externalProfiles: {
          leetcodeSolved: lcSolved,
          leetcodeRating: ext.leetcode_verified ? (ext.leetcode_rating ?? 0) : 0,
          gfgSolved,
          codeforcesRating: cfRating,
          githubRepos: ghRepos,
          totalPlatformSolved
        }
      },
      overallVerdict
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
