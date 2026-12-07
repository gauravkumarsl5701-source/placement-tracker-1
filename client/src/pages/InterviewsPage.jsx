import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  Users,
  Plus,
  BookOpen,
  MessageSquare,
  Award,
  Sparkles,
  Search,
  ChevronDown,
  ChevronUp,
  Star,
  CheckCircle2,
  Trash2,
  BarChart3,
  Copy,
  Check,
  MessageCircle
} from 'lucide-react';
import Modal from '../components/Modal';
import PrepChatbot from '../components/PrepChatbot';

export default function InterviewsPage() {
  const { showToast } = useToast();
  const [copiedId, setCopiedId] = useState(null);
  const [activeSection, setActiveSection] = useState('mocks'); // 'mocks', 'questions', 'hr', 'feedback', 'analytics'
  const [mocks, setMocks] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [hrQuestions, setHrQuestions] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Question bank search/filter & expand state
  const [searchQ, setSearchQ] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [expandedQId, setExpandedQId] = useState(null);

  // Modals
  const [isMockModalOpen, setIsMockModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isHrModalOpen, setIsHrModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const [newMock, setNewMock] = useState({
    interviewer_name: 'Senior Alumni / Mentor',
    interview_type: 'Technical DSA',
    date: new Date().toISOString().split('T')[0],
    duration_minutes: 60,
    rating_out_of_10: 8.0,
    strengths: '',
    weaknesses: '',
    questions_asked: '',
    recommendations: ''
  });

  const [newFeedback, setNewFeedback] = useState({
    company_name: '',
    round_name: 'Round 1 - Coding & DSA',
    interview_date: new Date().toISOString().split('T')[0],
    verdict: 'Passed',
    technical_score: 8.5,
    communication_score: 9.0,
    questions_faced: '',
    reflection_notes: ''
  });

  const [newHr, setNewHr] = useState({
    question: '',
    category: 'Behavioral',
    star_situation: '',
    star_task: '',
    star_action: '',
    star_result: '',
    sample_response: '',
    is_prepared: true
  });

  const loadData = async () => {
    try {
      const [m, q, hr, fb, an] = await Promise.all([
        api.getMocks(),
        api.getQuestionBank({ search: searchQ, topic: selectedTopic }),
        api.getHrPrep(),
        api.getInterviewFeedback(),
        api.getInterviewAnalytics()
      ]);
      setMocks(m);
      setQuestions(q);
      setHrQuestions(hr);
      setFeedbacks(fb);
      setAnalytics(an);
    } catch (err) {
      console.error('Failed to load interviews data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [searchQ, selectedTopic]);

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Copied content to clipboard!', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateMock = async (e) => {
    e.preventDefault();
    try {
      await api.addMock(newMock);
      setIsMockModalOpen(false);
      showToast('Mock interview session logged!', 'success');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateFeedback = async (e) => {
    e.preventDefault();
    try {
      await api.addInterviewFeedback(newFeedback);
      setIsFeedbackModalOpen(false);
      showToast('Drive feedback saved successfully!', 'success');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateHr = async (e) => {
    e.preventDefault();
    try {
      await api.addHrPrep(newHr);
      setIsHrModalOpen(false);
      showToast('STAR interview response added!', 'success');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Interview Preparation Hub</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Mock interview logs, technical question bank, STAR behavioral answers, and round feedback analytics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setIsChatOpen(true)} className="btn btn-secondary text-xs">
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Quick Add Chat</span>
          </button>
          {activeSection === 'mocks' && (
            <button onClick={() => setIsMockModalOpen(true)} className="btn btn-primary text-xs">
              <Plus className="w-3.5 h-3.5" />
              <span>+ Log Mock Interview</span>
            </button>
          )}
          {activeSection === 'feedback' && (
            <button onClick={() => setIsFeedbackModalOpen(true)} className="btn btn-primary text-xs">
              <Plus className="w-3.5 h-3.5" />
              <span>+ Log Drive Feedback</span>
            </button>
          )}
          {activeSection === 'hr' && (
            <button onClick={() => setIsHrModalOpen(true)} className="btn btn-primary text-xs">
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add STAR Question</span>
            </button>
          )}
        </div>
      </div>

      {/* Module Navigation Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-white border border-slate-200">
        {[
          { id: 'mocks', label: 'Mock Tracker', icon: Users, count: mocks.length },
          { id: 'questions', label: 'Technical Question Bank', icon: BookOpen, count: questions.length },
          { id: 'hr', label: 'HR STAR Preparation', icon: MessageSquare, count: hrQuestions.length },
          { id: 'feedback', label: 'Round Feedback Log', icon: CheckCircle2, count: feedbacks.length },
          { id: 'analytics', label: 'Interview Analytics', icon: BarChart3 }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-white/20' : 'bg-slate-100'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SECTION 1: Feature 21 - Mock Interview Tracker */}
      {activeSection === 'mocks' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {mocks.map((m) => (
              <div key={m.id} className="glass-panel p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="badge badge-purple">{m.interview_type}</span>
                  <div className="flex items-center gap-1 text-amber-600 font-bold text-xs">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>{m.rating_out_of_10} / 10</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">{m.interviewer_name}</div>
                  <div className="text-[11px] text-slate-500">{m.date} • {m.duration_minutes} mins duration</div>
                </div>
                {m.strengths && (
                  <div className="text-[11px] p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-500/20">
                    <strong>Strengths:</strong> {m.strengths}
                  </div>
                )}
                {m.weaknesses && (
                  <div className="text-[11px] p-2 rounded-lg bg-rose-50 text-rose-700 border border-rose-500/20">
                    <strong>Areas to improve:</strong> {m.weaknesses}
                  </div>
                )}
                {m.recommendations && (
                  <div className="text-[11px] text-slate-500">
                    <strong>Recommendation:</strong> {m.recommendations}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: Feature 22 - Technical Question Bank */}
      {activeSection === 'questions' && (
        <div className="space-y-4">
          <div className="glass-panel p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-500" />
              <input
                type="text"
                placeholder="Search OS, DBMS, CN questions..."
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                className="form-input text-xs pl-8 py-1.5"
              />
            </div>
            <div className="flex items-center gap-2">
              {['All', 'Operating Systems', 'DBMS', 'Computer Networks', 'System Design & OOP'].map((top) => (
                <button
                  key={top}
                  onClick={() => setSelectedTopic(top === 'All' ? '' : top)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    (selectedTopic === top || (!selectedTopic && top === 'All'))
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {top}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {questions.map((q) => {
              const isExpanded = expandedQId === q.id;
              return (
                <div key={q.id} className="glass-panel p-4 transition-all">
                  <div
                    onClick={() => setExpandedQId(isExpanded ? null : q.id)}
                    className="flex items-start justify-between cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="badge badge-blue">{q.topic}</span>
                        {q.company_tag && <span className="badge badge-purple">{q.company_tag}</span>}
                        <span className={`badge ${q.difficulty === 'Hard' ? 'badge-hard' : 'badge-medium'}`}>{q.difficulty}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">{q.question}</h4>
                      <p className="text-[11px] text-slate-500">{q.subtopic}</p>
                    </div>
                    <button className="p-1 rounded text-slate-500 hover:text-slate-900">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-200 text-xs space-y-3 animate-fade-in">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <strong className="text-blue-600">Model Answer:</strong>
                          <p className="text-slate-700 mt-1 leading-relaxed whitespace-pre-wrap">{q.model_answer}</p>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleCopy(q.model_answer, q.id); }}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:text-slate-900 hover:bg-slate-200 transition-colors flex-shrink-0 text-[11px]"
                          title="Copy Answer"
                        >
                          {copiedId === q.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === q.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      {q.code_snippet && (
                        <div>
                          <strong className="text-emerald-600">Implementation Snippet:</strong>
                          <pre className="mt-1 p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 overflow-x-auto text-[11px]">
                            <code>{q.code_snippet}</code>
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 3: Feature 23 - HR Interview Preparation (STAR Framework) */}
      {activeSection === 'hr' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hrQuestions.map((h) => (
              <div key={h.id} className="glass-panel p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="badge badge-purple">{h.category}</span>
                  <span className="badge badge-easy">STAR Framework Ready</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">{h.question}</h4>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-100 border border-slate-200">
                    <span className="font-bold text-blue-600">S (Situation): </span>
                    <span className="text-slate-700">{h.star_situation}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-100 border border-slate-200">
                    <span className="font-bold text-blue-600">T (Task): </span>
                    <span className="text-slate-700">{h.star_task}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-100 border border-slate-200">
                    <span className="font-bold text-amber-600">A (Action): </span>
                    <span className="text-slate-700">{h.star_action}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-100 border border-slate-200">
                    <span className="font-bold text-emerald-600">R (Result): </span>
                    <span className="text-slate-700">{h.star_result}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 4: Feature 24 - Interview Feedback Recording */}
      {activeSection === 'feedback' && (
        <div className="glass-panel p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Actual Placement Drive Feedback Log</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                <tr>
                  <th className="py-2.5 px-4 rounded-l-lg">Company & Round</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Verdict</th>
                  <th className="py-2.5 px-3">Technical</th>
                  <th className="py-2.5 px-3">Communication</th>
                  <th className="py-2.5 px-4 rounded-r-lg">Reflection Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {feedbacks.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-100">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <div>{f.company_name}</div>
                      <div className="text-[11px] text-slate-500 font-normal">{f.round_name}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-500">{f.interview_date}</td>
                    <td className="py-3 px-3">
                      <span className={`badge ${f.verdict === 'Passed' ? 'badge-easy' : 'badge-medium'}`}>{f.verdict}</span>
                    </td>
                    <td className="py-3 px-3 text-emerald-600 font-semibold">{f.technical_score} / 10</td>
                    <td className="py-3 px-3 text-blue-600 font-semibold">{f.communication_score} / 10</td>
                    <td className="py-3 px-4 text-slate-700 max-w-xs">{f.reflection_notes || f.questions_faced}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 5: Feature 25 - Interview Analytics */}
      {activeSection === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="glass-panel p-5 text-center">
            <span className="text-xs font-bold text-slate-500 uppercase">Average Mock Rating</span>
            <div className="text-3xl font-black text-amber-600 mt-2">{analytics?.averageMockRating ?? 0} / 10</div>
            <p className="text-[11px] text-slate-500 mt-1">Based on {analytics?.totalMocks || 4} evaluated sessions</p>
          </div>
          <div className="glass-panel p-5 text-center">
            <span className="text-xs font-bold text-slate-500 uppercase">Technical Score in Drives</span>
            <div className="text-3xl font-black text-emerald-600 mt-2">{analytics?.averageTechnicalScore || 8.0} / 10</div>
            <p className="text-[11px] text-slate-500 mt-1">Live campus technical rounds</p>
          </div>
          <div className="glass-panel p-5 text-center">
            <span className="text-xs font-bold text-slate-500 uppercase">Communication & Behavioral</span>
            <div className="text-3xl font-black text-blue-600 mt-2">{analytics?.averageCommunicationScore || 8.5} / 10</div>
            <p className="text-[11px] text-slate-500 mt-1">STAR methodology adherence</p>
          </div>
        </div>
      )}

      {/* Add Mock Modal */}
      <Modal isOpen={isMockModalOpen} onClose={() => setIsMockModalOpen(false)} title="Log Mock Interview Session">
        <form onSubmit={handleCreateMock} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Interviewer Name / Role</label>
              <input
                type="text"
                required
                value={newMock.interviewer_name}
                onChange={(e) => setNewMock({ ...newMock, interviewer_name: e.target.value })}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Round Type</label>
              <select
                value={newMock.interview_type}
                onChange={(e) => setNewMock({ ...newMock, interview_type: e.target.value })}
                className="form-select"
              >
                <option value="Technical DSA">Technical DSA</option>
                <option value="System Design">System Design</option>
                <option value="Core CS">Core CS & OS</option>
                <option value="HR / Behavioral">HR / Behavioral</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rating (out of 10)</label>
              <input
                type="number"
                step="0.5"
                min="1"
                max="10"
                value={newMock.rating_out_of_10}
                onChange={(e) => setNewMock({ ...newMock, rating_out_of_10: parseFloat(e.target.value) || 7.0 })}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (Minutes)</label>
              <input
                type="number"
                value={newMock.duration_minutes}
                onChange={(e) => setNewMock({ ...newMock, duration_minutes: parseInt(e.target.value) || 45 })}
                className="form-input"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Strengths Observed</label>
            <textarea
              rows="2"
              value={newMock.strengths}
              onChange={(e) => setNewMock({ ...newMock, strengths: e.target.value })}
              className="form-textarea"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Weaknesses / Feedback</label>
            <textarea
              rows="2"
              value={newMock.weaknesses}
              onChange={(e) => setNewMock({ ...newMock, weaknesses: e.target.value })}
              className="form-textarea"
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
            <button type="button" onClick={() => setIsMockModalOpen(false)} className="btn btn-secondary text-xs">Cancel</button>
            <button type="submit" className="btn btn-primary text-xs">Save Mock Record</button>
          </div>
        </form>
      </Modal>

      {/* Add Drive Feedback Modal */}
      <Modal isOpen={isFeedbackModalOpen} onClose={() => setIsFeedbackModalOpen(false)} title="Log Drive Feedback">
        <form onSubmit={handleCreateFeedback} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Company</label>
              <input
                type="text"
                required
                placeholder="e.g. Google"
                value={newFeedback.company_name}
                onChange={(e) => setNewFeedback({ ...newFeedback, company_name: e.target.value })}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Round Name</label>
              <input
                type="text"
                value={newFeedback.round_name}
                onChange={(e) => setNewFeedback({ ...newFeedback, round_name: e.target.value })}
                className="form-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Verdict</label>
              <select
                value={newFeedback.verdict}
                onChange={(e) => setNewFeedback({ ...newFeedback, verdict: e.target.value })}
                className="form-select"
              >
                <option value="Passed">Passed</option>
                <option value="Waitlisted">Waitlisted</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tech Score (/10)</label>
              <input
                type="number"
                step="0.5"
                value={newFeedback.technical_score}
                onChange={(e) => setNewFeedback({ ...newFeedback, technical_score: parseFloat(e.target.value) || 8 })}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Comm Score (/10)</label>
              <input
                type="number"
                step="0.5"
                value={newFeedback.communication_score}
                onChange={(e) => setNewFeedback({ ...newFeedback, communication_score: parseFloat(e.target.value) || 8 })}
                className="form-input"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Reflection / Notes</label>
            <textarea
              rows="3"
              value={newFeedback.reflection_notes}
              onChange={(e) => setNewFeedback({ ...newFeedback, reflection_notes: e.target.value })}
              className="form-textarea"
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
            <button type="button" onClick={() => setIsFeedbackModalOpen(false)} className="btn btn-secondary text-xs">Cancel</button>
            <button type="submit" className="btn btn-primary text-xs">Save Drive Feedback</button>
          </div>
        </form>
      </Modal>

      {/* Add STAR Question Modal */}
      <Modal isOpen={isHrModalOpen} onClose={() => setIsHrModalOpen(false)} title="Add Behavioral Question (STAR Method)">
        <form onSubmit={handleCreateHr} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Question Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Describe a time you made a mistake on a project."
              value={newHr.question}
              onChange={(e) => setNewHr({ ...newHr, question: e.target.value })}
              className="form-input"
            />
          </div>
          <div className="space-y-2.5">
            <div>
              <label className="block text-xs font-semibold text-blue-600 mb-1">Situation (Context & background)</label>
              <textarea
                rows="2"
                value={newHr.star_situation}
                onChange={(e) => setNewHr({ ...newHr, star_situation: e.target.value })}
                className="form-textarea"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-blue-600 mb-1">Task (What was expected of you)</label>
              <textarea
                rows="2"
                value={newHr.star_task}
                onChange={(e) => setNewHr({ ...newHr, star_task: e.target.value })}
                className="form-textarea"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-amber-600 mb-1">Action (What specific steps you took)</label>
              <textarea
                rows="2"
                value={newHr.star_action}
                onChange={(e) => setNewHr({ ...newHr, star_action: e.target.value })}
                className="form-textarea"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-emerald-600 mb-1">Result (Quantifiable outcome & learning)</label>
              <textarea
                rows="2"
                value={newHr.star_result}
                onChange={(e) => setNewHr({ ...newHr, star_result: e.target.value })}
                className="form-textarea"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
            <button type="button" onClick={() => setIsHrModalOpen(false)} className="btn btn-secondary text-xs">Cancel</button>
            <button type="submit" className="btn btn-primary text-xs">Save STAR Answer</button>
          </div>
        </form>
      </Modal>

      <PrepChatbot
        mode="interview"
        isOpen={isChatOpen}
        onToggle={setIsChatOpen}
        onSuccess={loadData}
      />
    </div>
  );
}
