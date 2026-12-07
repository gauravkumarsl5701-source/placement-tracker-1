import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { get, run } from '../db/database.js';
import { generateToken, JWT_SECRET } from '../middleware/auth.js';

const router = Router();

router.post('/register', (req, res) => {
  try {
    const { email, password, fullName, rollNumber, college, branch } = req.body;
    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Email, password and name are required' });
    }

    const existing = get('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const result = run(
      `INSERT INTO users (email, password_hash, full_name, roll_number, college, branch, target_companies, bio)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        email,
        passwordHash,
        fullName,
        rollNumber || 'BTECH/2026/NEW',
        college || 'BIT Mesra',
        branch || 'Computer Science & Engineering',
        '',
        ''
      ]
    );

    const newUser = get('SELECT id, email, full_name, roll_number, college, branch FROM users WHERE id = ?', [result.lastInsertRowid]);
    const token = generateToken(newUser);

    // Initialize clean zeroed records for new user
    run(
      `INSERT INTO academic_records (user_id, cgpa, tenth_percentage, twelfth_percentage, active_backlogs, semester_gpas)
       VALUES (?, 0, 0, 0, 0, '[]')`,
      [newUser.id]
    );
    run(
      `INSERT INTO external_profiles (
        user_id, github_username, leetcode_username, gfg_username, codeforces_username,
        portfolio_url, linkedin_url, github_repos_count, github_stars_count, github_commits_count,
        leetcode_solved_count, leetcode_rating, gfg_solved_count, codeforces_rating
      ) VALUES (?, '', '', '', '', '', '', 0, 0, 0, 0, 0, 0, 0)`,
      [newUser.id]
    );

    const dsaTopics = [
      { name: 'Arrays & Vectors', target: 45 },
      { name: 'Strings & Two Pointers', target: 35 },
      { name: 'Linked Lists', target: 25 },
      { name: 'Stacks & Queues', target: 25 },
      { name: 'Trees & BST', target: 40 },
      { name: 'Graphs (BFS, DFS, Dijkstra)', target: 35 },
      { name: 'Dynamic Programming (1D, 2D)', target: 50 },
      { name: 'Recursion & Backtracking', target: 25 },
      { name: 'Sliding Window & Hashing', target: 25 },
      { name: 'Greedy Algorithms', target: 20 },
      { name: 'Tries & Bit Manipulation', target: 20 },
      { name: 'Heaps & Priority Queues', target: 20 }
    ];
    dsaTopics.forEach((t, idx) => {
      run(
        `INSERT INTO dsa_topics (user_id, topic_name, target_problems, solved_problems, mastery_level, order_index)
         VALUES (?, ?, ?, 0, 'Beginner', ?)`,
        [newUser.id, t.name, t.target, idx + 1]
      );
    });

    res.status(201).json({ user: newUser, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    const user = get('SELECT * FROM users WHERE email = ?', [email]);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isValid = bcrypt.compareSync(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user);
    const { password_hash, ...safeUser } = user;
    res.json({ user: safeUser, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    const user = get(
      'SELECT id, email, full_name, roll_number, college, branch, batch_year, target_role, target_companies, bio, avatar_url FROM users WHERE id = ?',
      [decoded.id]
    );
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
