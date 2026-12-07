-- Placement Preparation Tracker Database Schema
-- Compatible with MySQL 8.x and SQLite 3.x

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  roll_number VARCHAR(50) DEFAULT 'BTECH/60025/24',
  college VARCHAR(150) DEFAULT 'BIT Mesra Deoghar Campus',
  branch VARCHAR(100) DEFAULT 'Computer Science & Engineering',
  batch_year VARCHAR(20) DEFAULT '2022-2026',
  target_role VARCHAR(100) DEFAULT 'Software Development Engineer',
  target_companies TEXT DEFAULT 'Google, Microsoft, Amazon, Oracle, Atlassian',
  bio TEXT DEFAULT 'Aspiring Software Engineer passionate about algorithms, system design, and scalable backend architecture.',
  avatar_url VARCHAR(255) DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS academic_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  cgpa REAL DEFAULT 8.65,
  tenth_percentage REAL DEFAULT 94.2,
  twelfth_percentage REAL DEFAULT 92.8,
  active_backlogs INTEGER DEFAULT 0,
  semester_gpas TEXT, -- JSON array of [{semester: 1, sgpa: 8.4, credits: 22}, ...]
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS skill_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  skill_name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL, -- 'Language', 'Core CS', 'Framework/Tool', 'System Design', 'Aptitude'
  proficiency INTEGER DEFAULT 3, -- 1 to 5 scale
  verified BOOLEAN DEFAULT 0,
  notes TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS resumes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  version_name VARCHAR(100) NOT NULL,
  target_role VARCHAR(100),
  file_url VARCHAR(255),
  ats_score INTEGER DEFAULT 82, -- 0-100
  matched_keywords TEXT,
  missing_keywords TEXT,
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_primary BOOLEAN DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS external_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  github_username VARCHAR(100),
  leetcode_username VARCHAR(100),
  gfg_username VARCHAR(100),
  codeforces_username VARCHAR(100),
  portfolio_url VARCHAR(255),
  linkedin_url VARCHAR(255),
  github_repos_count INTEGER DEFAULT 14,
  github_stars_count INTEGER DEFAULT 32,
  github_commits_count INTEGER DEFAULT 380,
  leetcode_solved_count INTEGER DEFAULT 284,
  leetcode_rating INTEGER DEFAULT 1812,
  gfg_solved_count INTEGER DEFAULT 0,
  codeforces_rating INTEGER DEFAULT 0,
  verification_code VARCHAR(32),
  leetcode_verified BOOLEAN DEFAULT 0,
  codeforces_verified BOOLEAN DEFAULT 0,
  gfg_verified BOOLEAN DEFAULT 0,
  github_verified BOOLEAN DEFAULT 0,
  last_synced_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS dsa_topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  topic_name VARCHAR(100) NOT NULL,
  target_problems INTEGER DEFAULT 30,
  solved_problems INTEGER DEFAULT 0,
  mastery_level VARCHAR(30) DEFAULT 'Intermediate', -- Beginner, Intermediate, Advanced
  notes TEXT,
  order_index INTEGER DEFAULT 0,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS coding_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title VARCHAR(200) NOT NULL,
  platform VARCHAR(50) DEFAULT 'LeetCode', -- LeetCode, GFG, Codeforces, HackerRank, InterviewBit
  difficulty VARCHAR(20) DEFAULT 'Medium', -- Easy, Medium, Hard
  topic VARCHAR(100) NOT NULL,
  problem_url VARCHAR(255),
  solution_code TEXT,
  notes TEXT,
  time_spent_minutes INTEGER DEFAULT 25,
  is_revision_flagged BOOLEAN DEFAULT 0,
  solved_date DATE DEFAULT CURRENT_DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS contests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  contest_name VARCHAR(150) NOT NULL,
  platform VARCHAR(50) DEFAULT 'LeetCode',
  contest_date DATE DEFAULT CURRENT_DATE,
  rank INTEGER,
  rating_change INTEGER DEFAULT 0,
  new_rating INTEGER DEFAULT 1600,
  problems_solved INTEGER DEFAULT 2,
  total_problems INTEGER DEFAULT 4,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS goals_milestones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title VARCHAR(150) NOT NULL,
  category VARCHAR(50) DEFAULT 'DSA', -- 'DSA', 'Core CS', 'Applications', 'Interviews'
  target_count INTEGER DEFAULT 50,
  current_count INTEGER DEFAULT 0,
  deadline DATE,
  is_completed BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS daily_activity_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  activity_date DATE NOT NULL,
  problems_solved_count INTEGER DEFAULT 0,
  minutes_studied INTEGER DEFAULT 0,
  mock_interviews_count INTEGER DEFAULT 0,
  applications_sent_count INTEGER DEFAULT 0,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  company_name VARCHAR(100) NOT NULL,
  role VARCHAR(100) NOT NULL,
  stipend_ctc VARCHAR(100),
  location VARCHAR(100) DEFAULT 'Bangalore / Remote',
  tier VARCHAR(50) DEFAULT 'Tier 1 - Dream', -- Super Dream, Dream, Core, Mass
  application_type VARCHAR(50) DEFAULT 'On-Campus', -- On-Campus, Off-Campus, Referral
  status VARCHAR(50) DEFAULT 'Applied', -- Applied, OA Scheduled, Technical Round, HR Round, Offered, Rejected
  applied_date DATE DEFAULT CURRENT_DATE,
  deadline_date DATE,
  oa_date DATE,
  interview_date DATE,
  job_description TEXT,
  eligibility_criteria TEXT,
  notes TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS mock_interviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  interviewer_name VARCHAR(100) DEFAULT 'Peer Mock / Senior',
  interview_type VARCHAR(50) DEFAULT 'Technical DSA', -- Technical DSA, System Design, Core CS, HR / Behavioral
  date DATE DEFAULT CURRENT_DATE,
  duration_minutes INTEGER DEFAULT 45,
  rating_out_of_10 REAL DEFAULT 7.5,
  strengths TEXT,
  weaknesses TEXT,
  questions_asked TEXT,
  recommendations TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS interview_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  company_name VARCHAR(100) NOT NULL,
  round_name VARCHAR(100) DEFAULT 'Round 1 - Coding & DSA',
  interview_date DATE DEFAULT CURRENT_DATE,
  verdict VARCHAR(50) DEFAULT 'Passed', -- Passed, Waitlisted, Rejected, Pending
  technical_score REAL DEFAULT 8.0,
  communication_score REAL DEFAULT 8.5,
  questions_faced TEXT,
  reflection_notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS technical_question_bank (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic VARCHAR(100) NOT NULL,
  subtopic VARCHAR(100),
  company_tag VARCHAR(100) DEFAULT 'Top Tech',
  question TEXT NOT NULL,
  model_answer TEXT NOT NULL,
  code_snippet TEXT,
  difficulty VARCHAR(20) DEFAULT 'Medium',
  frequency_rating INTEGER DEFAULT 4 -- 1-5 scale
);

CREATE TABLE IF NOT EXISTS hr_question_prep (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  question TEXT NOT NULL,
  category VARCHAR(50) DEFAULT 'Behavioral', -- Behavioral, Introduction, Cultural, Leadership
  star_situation TEXT,
  star_task TEXT,
  star_action TEXT,
  star_result TEXT,
  sample_response TEXT,
  is_prepared BOOLEAN DEFAULT 0,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ml_readiness_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  calculated_date DATE DEFAULT CURRENT_DATE,
  readiness_score REAL NOT NULL, -- 0 to 100
  dsa_component REAL,
  academic_component REAL,
  projects_component REAL,
  interviews_component REAL,
  core_cs_component REAL,
  aptitude_component REAL,
  predicted_outcome VARCHAR(50), -- High Chance, Moderate Chance, Needs Improvement
  probability REAL,
  model_used VARCHAR(50) DEFAULT 'Random Forest Classifier',
  factors_summary TEXT, -- JSON breakdown of strongest contributing factors
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
