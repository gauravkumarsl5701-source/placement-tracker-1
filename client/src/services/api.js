const API_BASE = '/api';

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || data.message || `Request failed with status ${response.status}`);
  }
  return data;
}

export const api = {
  // Auth
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (details) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(details) }),
  getMe: () => apiRequest('/auth/me'),

  // Profile (Features 1-5)
  getProfile: () => apiRequest('/profile'),
  updateProfile: (profile) => apiRequest('/profile', { method: 'PUT', body: JSON.stringify(profile) }),
  getAcademics: () => apiRequest('/profile/academics'),
  updateAcademics: (data) => apiRequest('/profile/academics', { method: 'PUT', body: JSON.stringify(data) }),
  getSkills: () => apiRequest('/profile/skills'),
  addSkill: (skill) => apiRequest('/profile/skills', { method: 'POST', body: JSON.stringify(skill) }),
  deleteSkill: (id) => apiRequest(`/profile/skills/${id}`, { method: 'DELETE' }),
  getResumes: () => apiRequest('/profile/resumes'),
  addResume: (resume) => apiRequest('/profile/resumes', { method: 'POST', body: JSON.stringify(resume) }),
  extractResumeSkills: (id) => apiRequest(`/profile/resumes/${id}/extract-skills`, { method: 'POST' }),
  extractSkillsFromResume: (data = {}) => apiRequest('/profile/skills/extract-from-resume', { method: 'POST', body: JSON.stringify(data) }),
  setPrimaryResume: (id) => apiRequest(`/profile/resumes/${id}/primary`, { method: 'PUT' }),
  deleteResume: (id) => apiRequest(`/profile/resumes/${id}`, { method: 'DELETE' }),
  getExternalProfiles: () => apiRequest('/profile/external'),
  updateExternalProfiles: (data) => apiRequest('/profile/external', { method: 'PUT', body: JSON.stringify(data) }),
  syncGithub: (github_username) => apiRequest('/profile/external/sync-github', { method: 'POST', body: JSON.stringify({ github_username }) }),

  // DSA & Coding (Features 6-10)
  getDsaTopics: () => apiRequest('/dsa/topics'),
  addDsaTopic: (topic) => apiRequest('/dsa/topics', { method: 'POST', body: JSON.stringify(topic) }),
  updateDsaTopic: (id, data) => apiRequest(`/dsa/topics/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDsaTopic: (id) => apiRequest(`/dsa/topics/${id}`, { method: 'DELETE' }),
  getDifficultyStats: () => apiRequest('/dsa/difficulty-stats'),
  getQuestions: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/dsa/questions${qs ? `?${qs}` : ''}`);
  },
  addQuestion: (q) => apiRequest('/dsa/questions', { method: 'POST', body: JSON.stringify(q) }),
  updateQuestion: (id, q) => apiRequest(`/dsa/questions/${id}`, { method: 'PUT', body: JSON.stringify(q) }),
  deleteQuestion: (id) => apiRequest(`/dsa/questions/${id}`, { method: 'DELETE' }),
  getPlatformStats: () => apiRequest('/dsa/platforms'),
  syncPlatforms: (handles = {}) => apiRequest('/dsa/sync-platforms', { method: 'POST', body: JSON.stringify(handles) }),
  getContests: () => apiRequest('/dsa/contests'),
  addContest: (c) => apiRequest('/dsa/contests', { method: 'POST', body: JSON.stringify(c) }),

  // Analytics & Reports (Features 11-15)
  getWeakAreas: () => apiRequest('/analytics/weak-areas'),
  getDashboardSummary: () => apiRequest('/analytics/dashboard-summary'),
  getGoals: () => apiRequest('/analytics/goals'),
  addGoal: (goal) => apiRequest('/analytics/goals', { method: 'POST', body: JSON.stringify(goal) }),
  updateGoal: (id, data) => apiRequest(`/analytics/goals/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteGoal: (id) => apiRequest(`/analytics/goals/${id}`, { method: 'DELETE' }),
  getStreakHeatmap: () => apiRequest('/analytics/streak-heatmap'),
  logDailyActivity: (act) => apiRequest('/analytics/log-daily-activity', { method: 'POST', body: JSON.stringify(act) }),
  getMonthlyReport: () => apiRequest('/analytics/monthly-report'),

  // Applications (Features 16-20)
  getApplications: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/applications${qs ? `?${qs}` : ''}`);
  },
  addApplication: (app) => apiRequest('/applications', { method: 'POST', body: JSON.stringify(app) }),
  updateApplication: (id, app) => apiRequest(`/applications/${id}`, { method: 'PUT', body: JSON.stringify(app) }),
  deleteApplication: (id) => apiRequest(`/applications/${id}`, { method: 'DELETE' }),
  getDeadlines: () => apiRequest('/applications/deadlines'),
  getApplicationStats: () => apiRequest('/applications/statistics'),

  // Interviews (Features 21-25)
  getMocks: () => apiRequest('/interviews/mocks'),
  addMock: (m) => apiRequest('/interviews/mocks', { method: 'POST', body: JSON.stringify(m) }),
  deleteMock: (id) => apiRequest(`/interviews/mocks/${id}`, { method: 'DELETE' }),
  getQuestionBank: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/interviews/questions${qs ? `?${qs}` : ''}`);
  },
  addQuestionBank: (q) => apiRequest('/interviews/questions', { method: 'POST', body: JSON.stringify(q) }),
  getHrPrep: () => apiRequest('/interviews/hr-prep'),
  addHrPrep: (h) => apiRequest('/interviews/hr-prep', { method: 'POST', body: JSON.stringify(h) }),
  updateHrPrep: (id, h) => apiRequest(`/interviews/hr-prep/${id}`, { method: 'PUT', body: JSON.stringify(h) }),
  getInterviewFeedback: () => apiRequest('/interviews/feedback'),
  addInterviewFeedback: (f) => apiRequest('/interviews/feedback', { method: 'POST', body: JSON.stringify(f) }),
  getInterviewAnalytics: () => apiRequest('/interviews/analytics'),

  // Intelligent ML Layer (Features 26-30 + Slides 6, 10, 11)
  getReadinessScore: () => apiRequest('/ml/readiness-score'),
  getSkillGap: () => apiRequest('/ml/skill-gap'),
  getRecommendations: () => apiRequest('/ml/recommendations'),
  predictOutcome: () => apiRequest('/ml/predict'),
  getCompanyRecommendations: () => apiRequest('/ml/company-recommendations'),
  getModelsEvaluation: () => apiRequest('/ml/models-evaluation'),
  retrainModels: (data = {}) => apiRequest('/ml/retrain', { method: 'POST', body: JSON.stringify(data) }),
  getHistoricalDataset: () => apiRequest('/ml/dataset')
};
