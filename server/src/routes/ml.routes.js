import { Router } from 'express';
import {
  predictStudentReadiness,
  calculateReadinessScore,
  getStudentFeatures,
  getSkillGapAnalysis,
  getPersonalizedRecommendations,
  getCompanyRoleRecommendations,
  getTrainedModels,
  trainAllModels
} from '../ml/predictor.js';
import { historicalData, resetDataset } from '../ml/dataset.js';

const router = Router();

// Feature 26: Placement-readiness score (0-100%)
router.get('/readiness-score', (req, res) => {
  try {
    const userId = req.user.id;
    const features = getStudentFeatures(userId);
    const scoreData = calculateReadinessScore(features);
    res.json(scoreData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 27: Skill-gap analysis
router.get('/skill-gap', (req, res) => {
  try {
    const userId = req.user.id;
    const analysis = getSkillGapAnalysis(userId);
    res.json(analysis);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 28: Personalized study recommendations
router.get('/recommendations', (req, res) => {
  try {
    const userId = req.user.id;
    const recommendations = getPersonalizedRecommendations(userId);
    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 29: Readiness / outcome prediction & explainable factors
router.get('/predict', (req, res) => {
  try {
    const userId = req.user.id;
    const prediction = predictStudentReadiness(userId);
    res.json(prediction);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Feature 30: Company / role recommendations
router.get('/company-recommendations', (req, res) => {
  try {
    const userId = req.user.id;
    const recs = getCompanyRoleRecommendations(userId);
    res.json(recs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Model Architecture & Evaluation (Slides 6, 10, 11)
router.get('/models-evaluation', (req, res) => {
  try {
    const { modelEvaluations } = getTrainedModels();
    res.json(modelEvaluations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Retraining endpoint (Slide 10: Retrain over time with new outcomes)
router.post('/retrain', (req, res) => {
  try {
    const { sampleCount } = req.body;
    resetDataset(sampleCount || 450);
    const result = trainAllModels();
    res.json({
      message: 'All 3 candidate models (Logistic Regression, Random Forest, Gradient Boosting) retrained successfully!',
      evaluations: result.modelEvaluations
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Historical training dataset inspection (Slide 11: Step 1 - Historical Data)
router.get('/dataset', (req, res) => {
  try {
    res.json({
      totalSamples: historicalData.length,
      sampleRecords: historicalData.slice(0, 15),
      featureDescriptions: [
        { name: 'cgpa', description: 'Cumulative Grade Point Average (Scale of 10)' },
        { name: 'dsaSolved', description: 'Total DSA questions solved across platforms' },
        { name: 'dsaConsistency', description: 'Consistency index based on active daily streaks' },
        { name: 'coreSubjectCompletion', description: 'Mastery percentage in OS, DBMS, CN, OOP' },
        { name: 'projectCount', description: 'Number of verified production-grade projects' },
        { name: 'mockRating', description: 'Average rating from mock interview sessions' },
        { name: 'aptitudeScore', description: 'Quantitative and logical test benchmark (%)' },
        { name: 'contestRating', description: 'Competitive programming contest rating' }
      ]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
