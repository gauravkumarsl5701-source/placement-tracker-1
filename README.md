# Placement Preparation Tracker (Project MO/26)

**Submitted in partial fulfillment of the requirements for the award of Degree of B.Tech in Computer Science & Engineering**  
**Birla Institute of Technology, Mesra (Deoghar Campus)**

- **Group Number**: 14
  1. Aditya Jaiswal (`BTECH/60025/24`)
  2. Gaurav Kumar (`BTECH/60026/24`)
  3. Shivam Singh (`BTECH/60037/24`)
  4. Kishan Kumar (`BTECH/60070/24`)
- **Under the Guidance of**: Dr. Kamta Nath Mishra, Assistant Professor, BIT Mesra Deoghar Campus

---

## 🚀 Live Demo & Quick Launch

The project is already pre-configured, seeded with realistic student placement preparation data, and fully operational.

### Option 1: 1-Click Launch (Recommended)
Double-click **`start.bat`** in this project folder.
It launches the unified server and automatically opens your browser to:
👉 **[http://localhost:5000](http://localhost:5000)**

### Option 2: Command Line
```powershell
# From root directory:
cd server
npm start
# Opens http://localhost:5000
```

### Option 3: Development Mode (Hot Reloading)
Double-click **`start-dev.bat`** or run:
```powershell
# Terminal 1 (Backend API):
cd server
npm run dev

# Terminal 2 (React + Vite Client):
cd client
npm run dev
# Opens http://localhost:3000
```

---

## 📋 Comprehensive 30-Feature Roadmap Implementation

Every single feature outlined across **Slide 8 & 9** and the system architecture in **Slide 6, 10, 11, 12, 13** is implemented:

### 👤 Student & Profile (Slide 8)
- [x] **Feature 1: Student Profile Management**: Centralized student details (Name, Roll No, Department, Batch, Bio, Target Companies & Roles).
- [x] **Feature 2: Academic Performance Tracking**: Overall CGPA, 10th & 12th board percentages, active backlogs monitoring, and semester-by-semester SGPA progression tracker.
- [x] **Feature 3: Skill Profile Matrix**: Interactive technical competency matrix across Core CS, Languages, Frameworks, System Design, and Aptitude with 1-5 proficiency ratings.
- [x] **Feature 4: Resume Upload & Management**: Resume version archives with built-in instant **ATS Keyword Analyzer** calculating score % and highlighting missing keywords.
- [x] **Feature 5: Portfolio & GitHub Integration**: Live stats tracking for GitHub repositories, total stars, commit volume, portfolio URL, and LinkedIn handle.

### 💻 DSA & Coding (Slide 8)
- [x] **Feature 6: DSA Topic Tracker**: Syllabus progress bars for 12 core algorithmic topics (Arrays, Strings, Linked Lists, Trees, Graphs, DP, Heaps, etc.) with mastery levels.
- [x] **Feature 7: Problem Difficulty Tracking**: Distribution breakdown for **Easy, Medium, and Hard** problems with target vs solved counts.
- [x] **Feature 8: Coding-Question History**: Comprehensive solved question log with search, filters (topic, difficulty, revision flagged), time spent, and algorithmic notes.
- [x] **Feature 9: LeetCode / GFG / Codeforces Integration**: Real-time stats display for LeetCode Knight badge & rating, GeeksforGeeks solved score, and Codeforces Specialist rank.
- [x] **Feature 10: Contest-Performance Tracking**: Contest log tracker recording platform, global rank, rating changes (+/-), and rating progression over time.

### 📊 Analytics & Consistency (Slide 8)
- [x] **Feature 11: Topic-Wise Weak-Area Analysis**: Diagnostic engine identifying low-accuracy and high-revision topics with targeted study recommendations.
- [x] **Feature 12: Progress Dashboard**: High-level KPI summary, readiness score gauge, active applications count, streak counter, and recent activity feed.
- [x] **Feature 13: Goal Setting & Milestones**: Custom milestone creation with deadlines, target progress bars, and completion toggles.
- [x] **Feature 14: Streak & Consistency Heatmap**: 90-day interactive GitHub-style calendar heatmap tracking daily problems solved and minutes studied.
- [x] **Feature 15: Weekly & Monthly Reports**: Automated, printable **Placement Sprint Review Report** formatted for faculty advisors and placement mentors.

### 💼 Applications Pipeline (Slide 9)
- [x] **Feature 16: Job / Internship Application Tracker**: Interactive Kanban Board and List views across stages: *Applied*, *OA Scheduled*, *Technical Round*, *HR Round*, *Offered*, and *Rejected*.
- [x] **Feature 17: Company-Wise Status**: Tier categorization (Super Dream, Dream, Core), CTC/stipend details, and drive types (On-Campus vs Off-Campus).
- [x] **Feature 18: Deadline Reminders**: Urgent date alert pills for upcoming application deadlines, test slots, and technical interviews.
- [x] **Feature 19: Job-Description Storage**: Full archive of role descriptions, eligibility criteria, and customized interview notes.
- [x] **Feature 20: Application Statistics & Funnel**: Conversion metrics tracking progress from Application → OA → Interview → Offers with conversion rate %.

### 🎙️ Interviews & Preparation (Slide 9)
- [x] **Feature 21: Mock Interview Tracker**: Structured peer and mentor mock logs with /10 ratings, strengths observed, weaknesses, and recommendations.
- [x] **Feature 22: Technical Question Bank**: Curated, searchable question bank categorized by OS, DBMS, CN, and System Design with company tags (Google, Microsoft, Amazon) and code snippets.
- [x] **Feature 23: HR Interview Preparation**: STAR methodology framework (*Situation, Task, Action, Result*) for common behavioral questions.
- [x] **Feature 24: Interview Feedback Recording**: Real placement drive feedback log capturing round verdict, technical score, and communication score.
- [x] **Feature 25: Interview Analytics**: Statistical performance overview tracking mock ratings and drive conversion rates.

### 🧠 Intelligent Layer & ML Engine (Slide 9, 10, 11)
- [x] **Feature 26: Placement-Readiness Score**: Composite 0-100% readiness score with weighted contributions: DSA (30%), Academics (20%), Core CS (15%), Mock Interviews (15%), Projects (10%), Consistency (10%).
- [x] **Feature 27: Skill-Gap Analysis**: Benchmark comparison against industry archetypes (*Software Development Engineer*, *Full Stack Web Engineer*, *Systems & Backend Engineer*).
- [x] **Feature 28: Personalized Study Recommendations**: Prioritized dynamic action items (*High, Medium, Low*) with direct practice links.
- [x] **Feature 29: Readiness & Outcome Prediction**: Predictive classification engine estimating probability of securing Dream/Super Dream Tier-1 placements.
- [x] **Candidate Models Comparison (Slide 10 & 11)**:
  - **Logistic Regression (Multinomial / OvR)**
  - **Decision Trees / Random Forest Classifier**
  - **Gradient Boosting Classifier**
  - Evaluated with **Accuracy %, Precision %, Recall %, F1-Score %, and 3x3 Multiclass Confusion Matrix**.
  - **Explainable AI (Slide 10, Factor 5)**: Strongest contributing signals breakdown (DSA volume, CGPA, Consistency, Core CS, Mock rating, Projects).
  - **Periodic Model Retraining (Slide 10, Factor 6)**: Retrain button regenerating diverse historical data and evaluating candidate models.
- [x] **Feature 30: Company & Role Recommendations**: Smart matching engine aligning candidate profile and CGPA with top hiring companies (Google, Microsoft, Amazon, Atlassian, Adobe, Oracle).

---

## 🎨 UI/UX Design System & Experience Highlights

- **Linear/Vercel-inspired Aesthetics**: Deep slate palette (`#070b14`), radial gradient lighting, glassmorphic cards (`backdrop-blur-16px`), glowing dot indicators, and glowing badge accents.
- **In-App Toast Notification Engine**: Replaced disruptive native dialogs with non-blocking, tactile floating toasts with auto-dismissal and visual cues for problem logs, stage updates, skill additions, and syncs.
- **Fast Kanban Stage Steppers**: 1-click stage progression buttons (`←` and `→`) directly on Kanban application cards for rapid pipeline management.
- **Copy-to-Clipboard UX**: 1-click answer copying with immediate "Copied!" visual confirmation for Technical Question Bank model answers and STAR behavioral templates.
- **Fully Responsive Architecture**: Dedicated mobile slide-out drawer menu and adaptive grid layouts tailored for smartphones, tablets, and desktop workstations.

---

## 🌐 Complete Search Engine Optimization (SEO) & Web Standards

- **Metadata & Open Graph**: Comprehensive `meta` description, keywords, viewport, theme-color (`#4f46e5`), Open Graph (`og:title`, `og:description`, `og:image`, `og:url`), and Twitter Cards.
- **Rich JSON-LD Structured Data**: Embedded Schema.org `WebApplication` and `EducationalOrganization` markup establishing academic authority, creators, and rating rich snippets.
- **Search Engine Discovery**:
  - Direct dynamic **[`client/public/robots.txt`](client/public/robots.txt)** endpoint (`http://localhost:5000/robots.txt`).
  - Search engine **[`client/public/sitemap.xml`](client/public/sitemap.xml)** with priority mapping and timestamps (`http://localhost:5000/sitemap.xml`).
  - Progressive Web App **[`client/public/manifest.webmanifest`](client/public/manifest.webmanifest)** for homescreen installation.
- **Security & Performance Headers**:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: SAMEORIGIN`
  - `Referrer-Policy: strict-origin-when-cross-origin`

---

## 🛠️ Architecture & Tech Stack (Slide 6 & 15)

- **Frontend**: React 19, Vite 6, Tailwind CSS & Glassmorphism UI, Lucide Icons
- **Backend API**: Node.js 24, Express 4.21, CORS
- **Authentication**: JWT (`jsonwebtoken`) & `bcryptjs` password hashing
- **Database**:
  - `node:sqlite` (`placement_tracker.sqlite`) with native execution and zero configuration.
  - Complete MySQL 8.x schema in [`server/src/db/schema.sql`](server/src/db/schema.sql).
- **Machine Learning Layer**:
  - Multinomial Logistic Regression
  - Random Forest Ensemble Classifier
  - Gradient Boosting Machine
  - Feature engineering pipeline & Confusion Matrix generator.

---

## 👥 Team & Collaborators (Project MO/26 — Group 14)

- **Institution**: Birla Institute of Technology, Mesra (Deoghar Campus)
- **Course**: B.Tech in Computer Science & Engineering
- **Project Supervisor**: **Dr. Kamta Nath Mishra**, Assistant Professor, Dept. of CSE

| # | Collaborator | Roll Number | Email / Contact |
|---|---|---|---|
| 1 | **Aditya Jaiswal** | `BTECH/60025/24` | Project Collaborator |
| 2 | **Gaurav Kumar** | `BTECH/60026/24` | `gauravkumarsl5701@gmail.com` |
| 3 | **Shivam Singh** | `BTECH/60037/24` | Project Collaborator |
| 4 | **Kishan Kumar** | `BTECH/60070/24` | Project Collaborator |

### Adding Collaborators on GitHub
To give all group members push access on GitHub:
1. Open your GitHub repository → **Settings** → **Collaborators** → **Add people**.
2. Invite **Aditya Jaiswal**, **Shivam Singh**, and **Kishan Kumar** by their GitHub usernames or emails.
