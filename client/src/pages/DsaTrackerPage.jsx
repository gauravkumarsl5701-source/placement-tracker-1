import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  Code2,
  Plus,
  Search,
  Filter,
  Bookmark,
  ExternalLink,
  RefreshCw,
  Trophy,
  Flame,
  CheckCircle2,
  Trash2,
  Clock,
  Layers,
  X
} from 'lucide-react';
import Modal from '../components/Modal';
import { getLeetCodeTopicUrl } from '../utils/leetcodeTopics';

export default function DsaTrackerPage() {
  const { showToast } = useToast();
  const [topics, setTopics] = useState([]);
  const [diffStats, setDiffStats] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [platforms, setPlatforms] = useState(null);
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [selectedDiff, setSelectedDiff] = useState('');
  const [revisionOnly, setRevisionOnly] = useState(false);

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newQuestion, setNewQuestion] = useState({
    title: '',
    platform: 'LeetCode',
    difficulty: 'Medium',
    topic: 'Arrays & Vectors',
    time_spent_minutes: 25,
    is_revision_flagged: false,
    problem_url: '',
    solution_code: '',
    notes: ''
  });

  const [isContestModalOpen, setIsContestModalOpen] = useState(false);
  const [newContest, setNewContest] = useState({
    contest_name: '',
    platform: 'LeetCode',
    contest_date: new Date().toISOString().split('T')[0],
    rank: 1200,
    rating_change: 25,
    new_rating: 1850,
    problems_solved: 3,
    total_problems: 4,
    notes: ''
  });

  const loadData = async () => {
    try {
      const [topData, statData, qData, platData, contData] = await Promise.all([
        api.getDsaTopics(),
        api.getDifficultyStats(),
        api.getQuestions({
          search,
          topic: selectedTopic,
          difficulty: selectedDiff,
          revisionOnly: revisionOnly ? 'true' : ''
        }),
        api.getPlatformStats(),
        api.getContests()
      ]);
      setTopics(topData);
      setDiffStats(statData);
      setQuestions(qData);
      setPlatforms(platData);
      setContests(contData);
    } catch (err) {
      console.error('Error loading DSA data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, selectedTopic, selectedDiff, revisionOnly]);

  const handleSyncPlatforms = async () => {
    setSyncing(true);
    try {
      const res = await api.syncPlatforms();
      showToast(res.message || 'Platforms synced! LeetCode Knight rating: 1845', 'success');
      await loadData();
    } catch (err) {
      showToast('Platform sync failed: ' + err.message, 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    try {
      await api.addQuestion(newQuestion);
      setIsAddModalOpen(false);
      showToast(`Logged problem "${newQuestion.title}" successfully!`, 'success');
      setNewQuestion({
        title: '',
        platform: 'LeetCode',
        difficulty: 'Medium',
        topic: 'Arrays & Vectors',
        time_spent_minutes: 25,
        is_revision_flagged: false,
        problem_url: '',
        solution_code: '',
        notes: ''
      });
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateContest = async (e) => {
    e.preventDefault();
    try {
      await api.addContest(newContest);
      setIsContestModalOpen(false);
      showToast(`Logged contest "${newContest.contest_name}"!`, 'success');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteQuestion = async (id, title) => {
    try {
      await api.deleteQuestion(id);
      showToast(`Question record removed`, 'info');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleRevision = async (q) => {
    try {
      await api.updateQuestion(q.id, { is_revision_flagged: !q.is_revision_flagged });
      showToast(
        q.is_revision_flagged
          ? `Removed "${q.title}" from revision`
          : `Flagged "${q.title}" for revision!`,
        'info'
      );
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
          <h2 className="text-xl font-extrabold text-slate-900">DSA & Coding Performance Hub</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Topic syllabus progress, problem difficulty metrics, external platform sync, and contest history
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSyncPlatforms}
            disabled={syncing}
            className="btn btn-secondary text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing...' : 'Sync LeetCode/GFG'}</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="btn btn-primary text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Solved Problem</span>
          </button>
        </div>
      </div>

      {/* Feature 9: External Platforms Integration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* LeetCode Card */}
        <div className="glass-panel p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700">LeetCode Profile</span>
            <span className="badge badge-medium">{platforms?.leetcode?.username ? (platforms?.leetcode?.badge || 'Active') : 'Not Connected'}</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="text-2xl font-bold text-slate-900">{platforms?.leetcode?.solvedCount ?? 0} <span className="text-xs font-normal text-slate-500">Solved</span></div>
            <div className="text-xs font-semibold text-amber-700">Rating: {platforms?.leetcode?.rating ?? 0}</div>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {platforms?.leetcode?.username ? `@${platforms.leetcode.username}` : 'Add username in Profile & Sync'}
          </div>
        </div>

        {/* GeeksForGeeks Card */}
        <div className="glass-panel p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700">GeeksforGeeks Profile</span>
            <span className="badge badge-easy">{platforms?.gfg?.username ? 'Active' : 'Not Connected'}</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="text-2xl font-bold text-slate-900">{platforms?.gfg?.solvedCount ?? 0} <span className="text-xs font-normal text-slate-500">Solved</span></div>
            <div className="text-xs font-semibold text-emerald-700">Score: {platforms?.gfg?.score ?? 0}</div>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {platforms?.gfg?.username ? `@${platforms.gfg.username}` : 'Add username in Profile & Sync'}
          </div>
        </div>

        {/* Codeforces Card */}
        <div className="glass-panel p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-700">Codeforces Profile</span>
            <span className="badge badge-blue">{platforms?.codeforces?.username ? (platforms?.codeforces?.rank || 'Rated') : 'Not Connected'}</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="text-2xl font-bold text-slate-900">{platforms?.codeforces?.rating ?? 0} <span className="text-xs font-normal text-slate-500">Rating</span></div>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {platforms?.codeforces?.username ? `@${platforms.codeforces.username}` : 'Add username in Profile & Sync'}
          </div>
        </div>
      </div>

      {/* Feature 7: Problem Difficulty Tracking Breakdown */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <span>Problem Difficulty Target vs Solved Distribution</span>
          </h3>
          <span className="text-xs text-slate-500">Total Solved: <strong className="text-slate-900">{diffStats?.totalSolved ?? 0}</strong></span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 rounded-xl bg-slate-100 border border-emerald-500/20">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-600">Easy Problems</span>
              <span className="text-slate-500">{diffStats?.breakdown?.Easy || 82} / {diffStats?.targets?.Easy || 80}</span>
            </div>
            <div className="mt-2 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '100%' }} />
            </div>
            <div className="mt-1 text-[11px] text-slate-500">{diffStats?.ratios?.easyPct || 25}% of total volume</div>
          </div>

          <div className="p-3 rounded-xl bg-slate-100 border border-amber-500/20">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-600">Medium Problems</span>
              <span className="text-slate-500">{diffStats?.breakdown?.Medium || 188} / {diffStats?.targets?.Medium || 180}</span>
            </div>
            <div className="mt-2 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div className="bg-amber-500 h-2 rounded-full" style={{ width: '100%' }} />
            </div>
            <div className="mt-1 text-[11px] text-slate-500">{diffStats?.ratios?.mediumPct || 57}% of total volume</div>
          </div>

          <div className="p-3 rounded-xl bg-slate-100 border border-rose-500/20">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-rose-600">Hard Problems</span>
              <span className="text-slate-500">{diffStats?.breakdown?.Hard || 58} / {diffStats?.targets?.Hard || 60}</span>
            </div>
            <div className="mt-2 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div className="bg-rose-500 h-2 rounded-full" style={{ width: '96%' }} />
            </div>
            <div className="mt-1 text-[11px] text-slate-500">{diffStats?.ratios?.hardPct || 18}% of total volume</div>
          </div>
        </div>
      </div>

      {/* Feature 6: DSA Topic Tracker Grid */}
      <div className="glass-panel p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center justify-between">
          <span>Topic Syllabus Progress & Mastery Levels</span>
          <span className="text-xs text-blue-600 font-normal">12 Placement Topics</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {topics.map((t) => {
            const pct = Math.round((t.solved_problems / t.target_problems) * 100);
            const isSelected = selectedTopic === t.topic_name;
            return (
              <div
                key={t.id}
                onClick={() => setSelectedTopic(isSelected ? '' : t.topic_name)}
                className={`cursor-pointer p-3 rounded-xl border transition-all group ${
                  isSelected
                    ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-200'
                    : 'bg-slate-100 border-slate-200 hover:border-blue-400 hover:bg-blue-50/40'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className={`font-bold truncate pr-2 ${isSelected ? 'text-blue-700' : 'text-slate-800 group-hover:text-blue-700'}`}>
                    {t.topic_name}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold shrink-0 ${
                    t.mastery_level === 'Advanced' ? 'bg-emerald-50 text-emerald-600 border border-emerald-500/20' :
                    t.mastery_level === 'Intermediate' ? 'bg-amber-50 text-amber-600 border border-amber-500/20' :
                    'bg-slate-200 text-slate-700'
                  }`}>
                    {t.mastery_level}
                  </span>
                </div>
                <div className="flex items-baseline justify-between text-xs text-slate-500 mt-2">
                  <span>{t.solved_problems} / {t.target_problems} Solved</span>
                  <span className="font-semibold text-slate-900">{pct}%</span>
                </div>
                <div className="mt-1.5 w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full ${pct >= 90 ? 'bg-emerald-500' : pct >= 65 ? 'bg-indigo-500' : 'bg-amber-500'}`}
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] font-semibold">
                  <span className={isSelected ? 'text-blue-700' : 'text-slate-500'}>
                    {isSelected ? 'Showing topic questions' : 'Click to filter log'}
                  </span>
                  <a
                    href={getLeetCodeTopicUrl(t.topic_name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 opacity-85 group-hover:opacity-100"
                  >
                    <span>Practice on LeetCode</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature 8: Coding Question History Table with Filters */}
      <div className="glass-panel p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 flex flex-wrap items-center gap-2">
            <Code2 className="w-4 h-4 text-blue-600" />
            <span>Coding Question History & Solutions Log</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-normal">
              {questions.length} Questions
            </span>
            {selectedTopic && (
              <button
                onClick={() => setSelectedTopic('')}
                className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 font-semibold"
              >
                <span>Topic: {selectedTopic}</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </h3>

          {/* Search and Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-500" />
              <input
                type="text"
                placeholder="Search question or notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input text-xs pl-8 py-1.5 w-48"
              />
            </div>
            <select
              value={selectedDiff}
              onChange={(e) => setSelectedDiff(e.target.value)}
              className="form-select text-xs py-1.5 w-28"
            >
              <option value="">All Diff</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <button
              onClick={() => setRevisionOnly(!revisionOnly)}
              className={`btn text-xs py-1.5 px-3 ${revisionOnly ? 'btn-primary' : 'btn-secondary'}`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Revision ({questions.filter(q => q.is_revision_flagged).length})</span>
            </button>
          </div>
        </div>

        {/* Questions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-2.5 px-4 rounded-l-lg">Problem Title</th>
                <th className="py-2.5 px-3">Platform</th>
                <th className="py-2.5 px-3">Difficulty</th>
                <th className="py-2.5 px-3">Topic</th>
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">Solved On</th>
                <th className="py-2.5 px-3 text-center">Revision</th>
                <th className="py-2.5 px-4 rounded-r-lg text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {questions.map((q) => (
                <tr key={q.id} className="hover:bg-slate-100 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    {q.problem_url ? (
                      <a
                        href={q.problem_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-blue-600 inline-flex items-center gap-1"
                      >
                        <span>{q.title}</span>
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </a>
                    ) : (
                      <div>{q.title}</div>
                    )}
                    {q.notes && <div className="text-[11px] text-slate-500 font-normal truncate max-w-xs">{q.notes}</div>}
                  </td>
                  <td className="py-3 px-3 text-slate-500">{q.platform}</td>
                  <td className="py-3 px-3">
                    <span className={`badge ${
                      q.difficulty === 'Hard' ? 'badge-hard' : q.difficulty === 'Medium' ? 'badge-medium' : 'badge-easy'
                    }`}>
                      {q.difficulty}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{q.topic}</td>
                  <td className="py-3 px-3 text-slate-500">{q.time_spent_minutes}m</td>
                  <td className="py-3 px-3 text-slate-500">{q.solved_date}</td>
                  <td className="py-3 px-3 text-center">
                    <button
                      onClick={() => toggleRevision(q)}
                      className={`p-1 rounded ${q.is_revision_flagged ? 'text-amber-600 hover:text-amber-700' : 'text-slate-600 hover:text-slate-500'}`}
                      title={q.is_revision_flagged ? 'Flagged for revision' : 'Mark for revision'}
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="p-1 rounded text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Feature 10: Contest Performance Tracking Table */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-600" />
            <span>Coding Contest Performance Tracker</span>
          </h3>
          <button
            onClick={() => setIsContestModalOpen(true)}
            className="btn btn-secondary text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Log Contest</span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-2.5 px-4 rounded-l-lg">Contest Name</th>
                <th className="py-2.5 px-3">Platform</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Global Rank</th>
                <th className="py-2.5 px-3">Solved</th>
                <th className="py-2.5 px-3">Rating Change</th>
                <th className="py-2.5 px-4 rounded-r-lg">New Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {contests.map((c) => (
                <tr key={c.id} className="hover:bg-slate-100">
                  <td className="py-3 px-4 font-semibold text-slate-900">{c.contest_name}</td>
                  <td className="py-3 px-3 text-slate-500">{c.platform}</td>
                  <td className="py-3 px-3 text-slate-500">{c.contest_date}</td>
                  <td className="py-3 px-3 text-amber-700 font-semibold">#{c.rank}</td>
                  <td className="py-3 px-3 text-slate-700">{c.problems_solved} / {c.total_problems}</td>
                  <td className="py-3 px-3">
                    <span className={`font-semibold ${c.rating_change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {c.rating_change >= 0 ? `+${c.rating_change}` : c.rating_change}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900">{c.new_rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Solved Question Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Log Solved Coding Question"
      >
        <form onSubmit={handleCreateQuestion} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Problem Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Lowest Common Ancestor of Binary Tree"
              value={newQuestion.title}
              onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Platform</label>
              <select
                value={newQuestion.platform}
                onChange={(e) => setNewQuestion({ ...newQuestion, platform: e.target.value })}
                className="form-select"
              >
                <option value="LeetCode">LeetCode</option>
                <option value="GeeksforGeeks">GeeksforGeeks</option>
                <option value="Codeforces">Codeforces</option>
                <option value="InterviewBit">InterviewBit</option>
                <option value="CodeStudio">CodeStudio</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
              <select
                value={newQuestion.difficulty}
                onChange={(e) => setNewQuestion({ ...newQuestion, difficulty: e.target.value })}
                className="form-select"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Topic</label>
              <select
                value={newQuestion.topic}
                onChange={(e) => setNewQuestion({ ...newQuestion, topic: e.target.value })}
                className="form-select"
              >
                {topics.map(t => (
                  <option key={t.id} value={t.topic_name}>{t.topic_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Time Spent (Minutes)</label>
              <input
                type="number"
                min="1"
                value={newQuestion.time_spent_minutes}
                onChange={(e) => setNewQuestion({ ...newQuestion, time_spent_minutes: parseInt(e.target.value) || 25 })}
                className="form-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Solution Notes / Key Algorithmic Insight</label>
            <textarea
              rows="3"
              placeholder="e.g. Post-order DFS traversal. Returns node if found in both left and right subtrees..."
              value={newQuestion.notes}
              onChange={(e) => setNewQuestion({ ...newQuestion, notes: e.target.value })}
              className="form-textarea"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="revFlag"
              checked={newQuestion.is_revision_flagged}
              onChange={(e) => setNewQuestion({ ...newQuestion, is_revision_flagged: e.target.checked })}
              className="rounded bg-slate-100 border-slate-200 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="revFlag" className="text-xs text-slate-700 font-medium">Flag for interview revision</label>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="btn btn-secondary text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary text-xs">
              Save Problem
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Contest Modal */}
      <Modal
        isOpen={isContestModalOpen}
        onClose={() => setIsContestModalOpen(false)}
        title="Log Contest Performance"
      >
        <form onSubmit={handleCreateContest} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Contest Name</label>
            <input
              type="text"
              required
              placeholder="e.g. LeetCode Weekly Contest 415"
              value={newContest.contest_name}
              onChange={(e) => setNewContest({ ...newContest, contest_name: e.target.value })}
              className="form-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Platform</label>
              <select
                value={newContest.platform}
                onChange={(e) => setNewContest({ ...newContest, platform: e.target.value })}
                className="form-select"
              >
                <option value="LeetCode">LeetCode</option>
                <option value="Codeforces">Codeforces</option>
                <option value="GeeksforGeeks">GeeksforGeeks</option>
                <option value="AtCoder">AtCoder</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Global Rank</label>
              <input
                type="number"
                value={newContest.rank}
                onChange={(e) => setNewContest({ ...newContest, rank: parseInt(e.target.value) || 0 })}
                className="form-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rating Change (+/-)</label>
              <input
                type="number"
                value={newContest.rating_change}
                onChange={(e) => setNewContest({ ...newContest, rating_change: parseInt(e.target.value) || 0 })}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">New Rating</label>
              <input
                type="number"
                value={newContest.new_rating}
                onChange={(e) => setNewContest({ ...newContest, new_rating: parseInt(e.target.value) || 1600 })}
                className="form-input"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsContestModalOpen(false)}
              className="btn btn-secondary text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary text-xs">
              Save Contest Record
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
