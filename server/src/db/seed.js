import bcrypt from 'bcryptjs';
import { get, run } from './database.js';

export function seedDatabase() {
  const existingUser = get('SELECT id FROM users LIMIT 1');
  if (existingUser) {
    console.log('Database already contains records. Skipping seed.');
    return existingUser.id;
  }

  console.log('Initializing clean new-user workspace...');

  const passwordHash = bcrypt.hashSync('password123', 10);

  // Create clean default new-user account with zero pre-filled progress
  const userResult = run(
    `INSERT INTO users (email, password_hash, full_name, roll_number, college, branch, batch_year, target_role, target_companies, bio)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'student@bitmesra.ac.in',
      passwordHash,
      'New Student',
      'BTECH/2026/001',
      'BIT Mesra Deoghar Campus',
      'Computer Science & Engineering',
      '2022-2026',
      'Software Development Engineer',
      '',
      ''
    ]
  );
  const userId = userResult.lastInsertRowid;

  // Empty academic record
  run(
    `INSERT INTO academic_records (user_id, cgpa, tenth_percentage, twelfth_percentage, active_backlogs, semester_gpas)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, 0, 0, 0, 0, '[]']
  );

  // Empty external profiles
  run(
    `INSERT INTO external_profiles (
      user_id, github_username, leetcode_username, gfg_username, codeforces_username,
      portfolio_url, linkedin_url, github_repos_count, github_stars_count, github_commits_count,
      leetcode_solved_count, leetcode_rating, gfg_solved_count, codeforces_rating
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, '', '', '', '', '', '', 0, 0, 0, 0, 0, 0, 0]
  );

  // Starter DSA syllabus topics at 0 solved
  const dsaTopicsList = [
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

  dsaTopicsList.forEach((t, idx) => {
    run(
      `INSERT INTO dsa_topics (user_id, topic_name, target_problems, solved_problems, mastery_level, order_index)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, t.name, t.target, 0, 'Beginner', idx + 1]
    );
  });

  console.log('Clean new-user workspace initialized.');
  return userId;
}
