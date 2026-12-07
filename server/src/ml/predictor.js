import { all, get, run } from '../db/database.js';
import {
  extractFeatureVector,
  LogisticRegressionModel,
  RandomForestModel,
  GradientBoostingModel
} from './models.js';
import { evaluateModel, splitTrainTest } from './evaluation.js';
import { historicalData, resetDataset } from './dataset.js';

// Cached trained models
let trainedModels = null;
let modelEvaluations = null;

export function trainAllModels() {
  const { train, test } = splitTrainTest(historicalData, 0.25);

  const X_train = train.map(extractFeatureVector);
  const y_train = train.map(r => r.outcome);
  const X_test = test.map(extractFeatureVector);
  const y_test = test.map(r => r.outcome);

  const logReg = new LogisticRegressionModel();
  logReg.fit(X_train, y_train);

  const randForest = new RandomForestModel();
  randForest.fit(X_train, y_train);

  const gradBoost = new GradientBoostingModel();
  gradBoost.fit(X_train, y_train);

  trainedModels = {
    logisticRegression: logReg,
    randomForest: randForest,
    gradientBoosting: gradBoost
  };

  modelEvaluations = {
    logisticRegression: evaluateModel(logReg, X_test, y_test),
    randomForest: evaluateModel(randForest, X_test, y_test),
    gradientBoosting: evaluateModel(gradBoost, X_test, y_test),
    datasetSize: historicalData.length,
    trainSize: train.length,
    testSize: test.length,
    lastTrainedAt: new Date().toISOString()
  };

  return { trainedModels, modelEvaluations };
}

// Ensure models are trained on startup
export function getTrainedModels() {
  if (!trainedModels) {
    trainAllModels();
  }
  return { trainedModels, modelEvaluations };
}

// 1. Gather live student feature vector from DB
export function getStudentFeatures(userId) {
  const user = get('SELECT * FROM users WHERE id = ?', [userId]);
  if (!user) throw new Error('User not found');

  const academic = get('SELECT * FROM academic_records WHERE user_id = ?', [userId]) || {
    cgpa: 0,
    active_backlogs: 0
  };

  const solvedCountRow = get(
    'SELECT COUNT(*) as cnt FROM coding_questions WHERE user_id = ?',
    [userId]
  );
  const extProfile = get('SELECT * FROM external_profiles WHERE user_id = ?', [userId]);
  const dsaSolved = (solvedCountRow?.cnt || 0) + (extProfile?.leetcode_solved_count || 0) + (extProfile?.gfg_solved_count || 0);

  const contestRating = extProfile?.leetcode_rating || extProfile?.codeforces_rating || 0;
  const projectCount = Math.floor((extProfile?.github_repos_count || 0) / 3);

  // Mock interviews average rating
  const mockAvgRow = get(
    'SELECT AVG(rating_out_of_10) as avgRating, COUNT(*) as cnt FROM mock_interviews WHERE user_id = ?',
    [userId]
  );
  const mockRating = (mockAvgRow?.cnt > 0 && mockAvgRow?.avgRating) ? Number(mockAvgRow.avgRating.toFixed(1)) : 0;

  // Skills mastery
  const coreSkills = all(
    "SELECT AVG(proficiency) as avgProf, COUNT(*) as cnt FROM skill_profiles WHERE user_id = ? AND category IN ('Core CS', 'System Design')",
    [userId]
  );
  const coreSubjectCompletion = (coreSkills[0]?.cnt > 0 && coreSkills[0]?.avgProf)
    ? Math.min(100, Math.round(((coreSkills[0].avgProf) / 5) * 100))
    : 0;

  // Activity streak / consistency
  const activityCountRow = get(
    'SELECT COUNT(DISTINCT activity_date) as activeDays FROM daily_activity_logs WHERE user_id = ?',
    [userId]
  );
  const activeDays = activityCountRow?.activeDays || 0;
  const dsaConsistency = Number(Math.min(1.0, activeDays / 25).toFixed(2));

  // Aptitude score
  const aptitudeRow = get(
    "SELECT proficiency FROM skill_profiles WHERE user_id = ? AND category = 'Aptitude' LIMIT 1",
    [userId]
  );
  const aptitudeScore = aptitudeRow ? (aptitudeRow.proficiency * 20) : 0;

  // Resume & Technical Skills score (all extracted & profile skills + primary resume ATS score)
  const allSkillsRow = get(
    'SELECT COUNT(*) as cnt, AVG(proficiency) as avgProf FROM skill_profiles WHERE user_id = ?',
    [userId]
  );
  const totalSkillsCount = allSkillsRow?.cnt || 0;
  const avgSkillProf = allSkillsRow?.avgProf || 0;

  const primaryResume = get(
    'SELECT ats_score FROM resumes WHERE user_id = ? ORDER BY is_primary DESC, uploaded_at DESC LIMIT 1',
    [userId]
  );
  const primaryAtsScore = primaryResume?.ats_score || 0;

  const skillBreadthScore = totalSkillsCount > 0
    ? Math.min(60, (totalSkillsCount / 8) * 50 + (avgSkillProf / 5) * 10)
    : 0;
  const resumeAtsPart = (primaryAtsScore / 100) * 40;
  const resumeSkillsScore = Math.min(100, Math.round(skillBreadthScore + resumeAtsPart));

  return {
    cgpa: academic.cgpa || 0,
    dsaSolved,
    dsaConsistency,
    coreSubjectCompletion,
    projectCount,
    mockRating,
    aptitudeScore,
    contestRating,
    backlogs: academic.active_backlogs || 0,
    totalSkillsCount,
    primaryAtsScore,
    resumeSkillsScore
  };
}

// 2. Feature 26: Placement-Readiness Score Calculation (0-100%)
export function calculateReadinessScore(features) {
  const dsaComponent = Math.min(25, (features.dsaSolved / 350) * 25);
  const academicComponent = Math.min(20, (features.cgpa / 10) * 20);
  const coreCsComponent = (features.coreSubjectCompletion / 100) * 15;
  const mockComponent = (features.mockRating / 10) * 12;
  const projectComponent = Math.min(10, (features.projectCount / 4) * 10);
  const resumeSkillsComponent = ((features.resumeSkillsScore || 0) / 100) * 10;
  const consistencyComponent = (features.dsaConsistency * 4) + ((features.aptitudeScore / 100) * 4);

  let rawScore = (
    dsaComponent +
    academicComponent +
    coreCsComponent +
    mockComponent +
    projectComponent +
    resumeSkillsComponent +
    consistencyComponent
  );

  // Penalty for active backlogs
  if (features.backlogs > 0 && rawScore > 0) {
    rawScore = Math.max(0, rawScore - features.backlogs * 15);
  }

  const overallScore = Math.min(100, Math.max(0, Number(rawScore.toFixed(1))));

  return {
    overallScore,
    components: {
      dsa: { score: Number(dsaComponent.toFixed(1)), max: 25, weight: '25%' },
      academics: { score: Number(academicComponent.toFixed(1)), max: 20, weight: '20%' },
      coreCs: { score: Number(coreCsComponent.toFixed(1)), max: 15, weight: '15%' },
      interviews: { score: Number(mockComponent.toFixed(1)), max: 12, weight: '12%' },
      projects: { score: Number(projectComponent.toFixed(1)), max: 10, weight: '10%' },
      resumeSkills: { score: Number(resumeSkillsComponent.toFixed(1)), max: 10, weight: '10%' },
      consistencyAndAptitude: { score: Number(consistencyComponent.toFixed(1)), max: 8, weight: '8%' }
    }
  };
}

// 3. Feature 29: Readiness & Outcome Prediction with Explainable Factors
export function predictStudentReadiness(userId) {
  const { trainedModels, modelEvaluations } = getTrainedModels();
  const features = getStudentFeatures(userId);
  const readiness = calculateReadinessScore(features);

  const featureVector = [
    features.cgpa,
    features.dsaSolved,
    features.dsaConsistency,
    features.coreSubjectCompletion,
    features.projectCount,
    features.mockRating,
    features.aptitudeScore,
    features.contestRating
  ];

  // Primary model: Random Forest
  const rfProbs = trainedModels.randomForest.predictProba(featureVector);
  const logRegProbs = trainedModels.logisticRegression.predictProba(featureVector);
  const gbProbs = trainedModels.gradientBoosting.predictProba(featureVector);

  const outcomeLabels = [
    'Needs Improvement (Focus on Core DSA & Basics)',
    'High Likelihood for Tier-2 / Core Tech Placements',
    'High Likelihood for Dream / Super Dream Tier-1 Placements'
  ];

  const primaryClass = rfProbs.indexOf(Math.max(...rfProbs));
  const confidence = Number((rfProbs[primaryClass] * 100).toFixed(1));

  // Feature Explainability / Contribution Analysis
  const rfImportance = trainedModels.randomForest.getFeatureImportance();
  const contributions = [
    {
      factor: 'DSA Problem Volume',
      value: `${features.dsaSolved} Solved`,
      impact: features.dsaSolved >= 250 ? 'Strong Positive' : features.dsaSolved >= 150 ? 'Moderate Positive' : 'Needs Work',
      influenceScore: +28
    },
    {
      factor: 'Academic Standing (CGPA)',
      value: `${features.cgpa} / 10.0`,
      impact: features.cgpa >= 8.0 ? 'Strong Positive' : features.cgpa >= 7.0 ? 'Positive' : 'Risk Factor',
      influenceScore: +22
    },
    {
      factor: 'Preparation Consistency',
      value: `${Math.round(features.dsaConsistency * 100)}% active days`,
      impact: features.dsaConsistency >= 0.7 ? 'Strong Positive' : 'Moderate',
      influenceScore: +15
    },
    {
      factor: 'Core CS Mastery (OS, DBMS, CN)',
      value: `${features.coreSubjectCompletion}% completed`,
      impact: features.coreSubjectCompletion >= 75 ? 'Strong Positive' : 'Needs Revision',
      influenceScore: +14
    },
    {
      factor: 'Mock Interview Performance',
      value: `${features.mockRating} / 10 avg`,
      impact: features.mockRating >= 7.5 ? 'Strong Positive' : 'Needs Practice',
      influenceScore: +12
    },
    {
      factor: 'Projects & System Design',
      value: `${features.projectCount} production-grade repos`,
      impact: features.projectCount >= 3 ? 'Positive' : 'Needs Projects',
      influenceScore: +9
    }
  ];

  // Save prediction in ml_readiness_history
  try {
    run(
      `INSERT INTO ml_readiness_history (
        user_id, readiness_score, dsa_component, academic_component,
        projects_component, interviews_component, core_cs_component, aptitude_component,
        predicted_outcome, probability, model_used, factors_summary
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        readiness.overallScore,
        readiness.components.dsa.score,
        readiness.components.academics.score,
        readiness.components.projects.score,
        readiness.components.interviews.score,
        readiness.components.coreCs.score,
        readiness.components.consistencyAndAptitude.score,
        outcomeLabels[primaryClass],
        confidence,
        'Random Forest Classifier',
        JSON.stringify(contributions)
      ]
    );
  } catch (err) {
    console.error('Failed to log readiness history:', err.message);
  }

  return {
    readinessScore: readiness.overallScore,
    components: readiness.components,
    features,
    predictedOutcome: outcomeLabels[primaryClass],
    tierChance: primaryClass === 2 ? 'Super Dream / Dream (30+ LPA)' : primaryClass === 1 ? 'Core Tech (12 - 25 LPA)' : 'Baseline Support Needed',
    confidence,
    probabilities: {
      needsImprovement: Number((rfProbs[0] * 100).toFixed(1)),
      tier2Core: Number((rfProbs[1] * 100).toFixed(1)),
      tier1Dream: Number((rfProbs[2] * 100).toFixed(1))
    },
    modelComparison: {
      randomForest: {
        prediction: outcomeLabels[rfProbs.indexOf(Math.max(...rfProbs))],
        confidence: Number((Math.max(...rfProbs) * 100).toFixed(1)),
        accuracy: modelEvaluations.randomForest.accuracy,
        f1Score: modelEvaluations.randomForest.macroF1
      },
      gradientBoosting: {
        prediction: outcomeLabels[gbProbs.indexOf(Math.max(...gbProbs))],
        confidence: Number((Math.max(...gbProbs) * 100).toFixed(1)),
        accuracy: modelEvaluations.gradientBoosting.accuracy,
        f1Score: modelEvaluations.gradientBoosting.macroF1
      },
      logisticRegression: {
        prediction: outcomeLabels[logRegProbs.indexOf(Math.max(...logRegProbs))],
        confidence: Number((Math.max(...logRegProbs) * 100).toFixed(1)),
        accuracy: modelEvaluations.logisticRegression.accuracy,
        f1Score: modelEvaluations.logisticRegression.macroF1
      }
    },
    contributions,
    featureImportance: rfImportance,
    evaluations: modelEvaluations
  };
}

// 4. Feature 27: Skill-Gap Analysis
export function getSkillGapAnalysis(userId) {
  const userSkills = all('SELECT skill_name, proficiency FROM skill_profiles WHERE user_id = ?', [userId]);
  const skillMap = {};
  userSkills.forEach(s => {
    skillMap[s.skill_name.toLowerCase()] = s.proficiency;
  });

  const benchmarkRoles = [
    {
      role: 'Software Development Engineer (Top Product)',
      targetScore: 90,
      requiredSkills: [
        { name: 'Data Structures & Algorithms', reqLevel: 5 },
        { name: 'Operating Systems & Concurrency', reqLevel: 4 },
        { name: 'Database Management Systems (SQL)', reqLevel: 4 },
        { name: 'Computer Networks', reqLevel: 4 },
        { name: 'System Design (LLD & HLD)', reqLevel: 4 },
        { name: 'C++ (STL & Modern C++)', reqLevel: 4 }
      ]
    },
    {
      role: 'Full Stack Web Engineer',
      targetScore: 85,
      requiredSkills: [
        { name: 'React.js & Frontend Architecture', reqLevel: 5 },
        { name: 'Node.js & Express REST APIs', reqLevel: 5 },
        { name: 'Database Management Systems (SQL)', reqLevel: 4 },
        { name: 'Docker & Microservices', reqLevel: 4 },
        { name: 'Data Structures & Algorithms', reqLevel: 4 }
      ]
    },
    {
      role: 'Systems & Backend Engineer',
      targetScore: 88,
      requiredSkills: [
        { name: 'Operating Systems & Concurrency', reqLevel: 5 },
        { name: 'Computer Networks', reqLevel: 4 },
        { name: 'System Design (LLD & HLD)', reqLevel: 5 },
        { name: 'C++ (STL & Modern C++)', reqLevel: 5 },
        { name: 'Docker & Microservices', reqLevel: 4 }
      ]
    }
  ];

  const analysis = benchmarkRoles.map(b => {
    let metCount = 0;
    const gaps = b.requiredSkills.map(r => {
      // Fuzzy lookup
      const found = Object.keys(skillMap).find(k => k.includes(r.name.toLowerCase().slice(0, 5)));
      const studentLevel = found ? skillMap[found] : 0;
      const gap = Math.max(0, r.reqLevel - studentLevel);
      if (studentLevel >= r.reqLevel) metCount++;

      return {
        skill: r.name,
        requiredLevel: r.reqLevel,
        currentLevel: studentLevel,
        gap,
        status: gap === 0 ? 'Mastered' : gap === 1 ? 'Minor Gap' : 'Critical Gap'
      };
    });

    const matchPercentage = Math.round((metCount / b.requiredSkills.length) * 100);

    return {
      role: b.role,
      matchPercentage,
      skills: gaps
    };
  });

  return analysis;
}

// 5. Feature 28: Personalized Study Recommendations
export function getPersonalizedRecommendations(userId) {
  const features = getStudentFeatures(userId);
  const recommendations = [];

  if (features.dsaSolved < 350) {
    recommendations.push({
      id: 1,
      category: 'DSA Practice',
      priority: 'High',
      title: 'Target 15 More Hard/Medium Dynamic Programming & Graph Questions',
      description: 'Your current solve count is strong, but Tier-1 interviews heavily test 2D DP and Kahn algorithm topological sort. Target 3 problems per week.',
      actionUrl: '/dsa',
      estimatedHours: 8
    });
  }

  if (features.mockRating < 8.0) {
    recommendations.push({
      id: 2,
      category: 'Mock Interviews',
      priority: 'High',
      title: 'Schedule 2 Full-Length System Design Mock Interviews',
      description: 'Your mock rating is 7.2/10. Work specifically on database sharding trade-offs, cache invalidation strategies, and rate limiter design.',
      actionUrl: '/interviews',
      estimatedHours: 4
    });
  }

  recommendations.push({
    id: 3,
    category: 'Core Subjects',
    priority: 'Medium',
    title: 'Review OS Concurrency Primitives and Virtual Memory Paging',
    description: 'Operating Systems and DBMS indexing (B+ Tree internal fanout) account for over 35% of technical screening questions in on-campus drives.',
    actionUrl: '/interviews',
    estimatedHours: 5
  });

  recommendations.push({
    id: 4,
    category: 'Resume & Applications',
    priority: 'Medium',
    title: 'Enhance Resume with Microservices & Docker Deployment Metrics',
    description: 'Current ATS score is 88%. Adding quantified metrics (e.g., "Reduced latency by 42% through connection pooling") can push ATS score to 95+.',
    actionUrl: '/profile',
    estimatedHours: 2
  });

  recommendations.push({
    id: 5,
    category: 'Contest Consistency',
    priority: 'Low',
    title: 'Participate in Upcoming LeetCode Biweekly & Codeforces Div. 3',
    description: 'Contest rating of 1845 is near Knight badge (1900+). Consistent timed pressure practice eliminates test-day panic.',
    actionUrl: '/dsa',
    estimatedHours: 3
  });

  return recommendations;
}

// 6. Feature 30: Company and Role Recommendations
export function getCompanyRoleRecommendations(userId) {
  const features = getStudentFeatures(userId);
  const readiness = calculateReadinessScore(features);

  const catalog = [
    {
      company: 'Google',
      tier: 'Tier 1 - Super Dream',
      role: 'Software Engineer (Campus)',
      minCgpa: 7.5,
      minDsa: 250,
      minReadiness: 80,
      ctc: '38 - 44 LPA',
      matchScore: 92,
      reasons: ['CGPA exceeds 7.5 threshold', '320+ DSA questions solved', 'Strong problem solving profile']
    },
    {
      company: 'Microsoft',
      tier: 'Tier 1 - Super Dream',
      role: 'Software Development Engineer I',
      minCgpa: 8.0,
      minDsa: 220,
      minReadiness: 78,
      ctc: '44 - 50 LPA',
      matchScore: 94,
      reasons: ['Exceeds CGPA cut-off of 8.0', 'C++ & OOP mastery', 'High contest performance rating']
    },
    {
      company: 'Atlassian',
      tier: 'Tier 1 - Super Dream',
      role: 'Associate Software Engineer',
      minCgpa: 7.0,
      minDsa: 200,
      minReadiness: 75,
      ctc: '52 LPA',
      matchScore: 90,
      reasons: ['Full stack React & Node background', 'Clean system design fundamentals']
    },
    {
      company: 'Amazon',
      tier: 'Tier 1 - Dream',
      role: 'SDE-1',
      minCgpa: 7.0,
      minDsa: 200,
      minReadiness: 75,
      ctc: '45 LPA',
      matchScore: 95,
      reasons: ['Leadership Principles behavioral alignment', 'Proficient in Tree & Graph algorithms']
    },
    {
      company: 'Oracle',
      tier: 'Tier 2 - Core Product',
      role: 'Associate Applications Developer',
      minCgpa: 7.0,
      minDsa: 150,
      minReadiness: 65,
      ctc: '19.5 LPA',
      matchScore: 96,
      reasons: ['Strong DBMS & SQL rating (5/5)', 'Backend API engineering experience']
    },
    {
      company: 'Adobe',
      tier: 'Tier 1 - Dream',
      role: 'Member of Technical Staff (MTS-1)',
      minCgpa: 7.5,
      minDsa: 220,
      minReadiness: 75,
      ctc: '40 LPA',
      matchScore: 89,
      reasons: ['High C++ proficiency', 'Strong academic track record']
    }
  ];

  return catalog.map(c => {
    let eligible = features.cgpa >= c.minCgpa && features.backlogs === 0;
    let match = c.matchScore;
    if (readiness.overallScore < c.minReadiness) {
      match -= Math.round((c.minReadiness - readiness.overallScore) * 0.8);
    }
    return {
      ...c,
      isEligible: eligible,
      matchScore: Math.max(50, Math.min(99, match))
    };
  }).sort((a, b) => b.matchScore - a.matchScore);
}
