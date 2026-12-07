import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  LineChart,
  AlertTriangle,
  Target,
  Flame,
  FileCheck,
  Plus,
  CheckCircle2,
  Trash2,
  Clock,
  Printer,
  Sparkles,
  BarChart3,
  Code2,
  Terminal,
  BookOpen,
  Github,
  ExternalLink
} from 'lucide-react';
import Heatmap from '../components/Heatmap';
import Modal from '../components/Modal';
import { getLeetCodeTopicUrl } from '../utils/leetcodeTopics';

export default function AnalyticsPage() {
  const { showToast } = useToast();
  const [weakAreas, setWeakAreas] = useState([]);
  const [goals, setGoals] = useState([]);
  const [heatmap, setHeatmap] = useState(null);
  const [report, setReport] = useState(null);
  const [platforms, setPlatforms] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: '',
    category: 'DSA',
    target_count: 50,
    current_count: 0,
    deadline: ''
  });

  const [isLogActivityModalOpen, setIsLogActivityModalOpen] = useState(false);
  const [dailyLog, setDailyLog] = useState({
    activity_date: new Date().toISOString().split('T')[0],
    problems_solved_count: 3,
    minutes_studied: 90,
    notes: 'Solved 2 Dynamic Programming medium problems and revised OS locks'
  });

  const loadData = async () => {
    try {
      const [w, g, h, r, p] = await Promise.all([
        api.getWeakAreas(),
        api.getGoals(),
        api.getStreakHeatmap(),
        api.getMonthlyReport(),
        api.getPlatformStats()
      ]);
      setWeakAreas(w);
      setGoals(g);
      setHeatmap(h);
      setReport(r);
      setPlatforms(p);
    } catch (err) {
      console.error('Failed to load analytics data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    try {
      await api.addGoal(newGoal);
      setIsGoalModalOpen(false);
      showToast(`Milestone "${newGoal.title}" created!`, 'success');
      setNewGoal({ title: '', category: 'DSA', target_count: 50, current_count: 0, deadline: '' });
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleGoal = async (g) => {
    try {
      await api.updateGoal(g.id, { is_completed: !g.is_completed });
      showToast(
        !g.is_completed
          ? `Milestone "${g.title}" achieved! 🎉`
          : `Milestone marked in-progress`,
        'success'
      );
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      await api.deleteGoal(id);
      showToast('Milestone removed', 'info');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleLogActivity = async (e) => {
    e.preventDefault();
    try {
      await api.logDailyActivity(dailyLog);
      setIsLogActivityModalOpen(false);
      showToast(`Daily activity logged! Streak maintained 🔥`, 'success');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Analytics, Consistency & Reports</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Weak area diagnostic, daily activity tracking, milestone goal tracker, and placement sprint evaluation reports
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLogActivityModalOpen(true)}
            className="btn btn-secondary text-xs"
          >
            <Flame className="w-3.5 h-3.5 text-amber-600" />
            <span>+ Log Today's Study Activity</span>
          </button>
          <button
            onClick={() => setIsGoalModalOpen(true)}
            className="btn btn-primary text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Create Milestone</span>
          </button>
        </div>
      </div>

      {/* Coding Profiles Analytics (LeetCode, Codeforces, GFG, GitHub) */}
      <div className="glass-panel p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <span>Coding Profiles Analytics</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Aggregated stats from your verified LeetCode, Codeforces, GeeksforGeeks, and GitHub accounts
            </p>
          </div>
          <div className="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full">
            Total Verified Solved:{' '}
            <span className="text-blue-700 font-bold">
              {(platforms?.leetcode?.verified ? platforms.leetcode.solvedCount : 0) +
                (platforms?.gfg?.verified ? platforms.gfg.solvedCount : 0)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold text-amber-700 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" /> LeetCode
              </span>
              <span className={`text-[10px] font-semibold ${platforms?.leetcode?.verified ? 'text-emerald-700' : 'text-slate-400'}`}>
                {platforms?.leetcode?.verified ? 'Verified' : 'Not verified'}
              </span>
            </div>
            <div className="text-xl font-bold text-slate-900">
              {platforms?.leetcode?.verified ? platforms.leetcode.solvedCount : 0}{' '}
              <span className="text-xs font-normal text-slate-500">solved</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Rating: {platforms?.leetcode?.verified ? platforms.leetcode.rating : 0}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold text-blue-700 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5" /> Codeforces
              </span>
              <span className={`text-[10px] font-semibold ${platforms?.codeforces?.verified ? 'text-emerald-700' : 'text-slate-400'}`}>
                {platforms?.codeforces?.verified ? 'Verified' : 'Not verified'}
              </span>
            </div>
            <div className="text-xl font-bold text-slate-900">
              {platforms?.codeforces?.verified ? platforms.codeforces.rating : 0}{' '}
              <span className="text-xs font-normal text-slate-500">rating</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Rank: {platforms?.codeforces?.verified ? platforms.codeforces.rank : 'Unrated'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold text-emerald-700 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> GeeksforGeeks
              </span>
              <span className={`text-[10px] font-semibold ${platforms?.gfg?.verified ? 'text-emerald-700' : 'text-slate-400'}`}>
                {platforms?.gfg?.verified ? 'Verified' : 'Not verified'}
              </span>
            </div>
            <div className="text-xl font-bold text-slate-900">
              {platforms?.gfg?.verified ? platforms.gfg.solvedCount : 0}{' '}
              <span className="text-xs font-normal text-slate-500">solved</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Score: {platforms?.gfg?.verified ? platforms.gfg.score : 0}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Github className="w-3.5 h-3.5" /> GitHub
              </span>
              <span className={`text-[10px] font-semibold ${platforms?.github?.verified ? 'text-emerald-700' : 'text-slate-400'}`}>
                {platforms?.github?.verified ? 'Verified' : 'Not verified'}
              </span>
            </div>
            <div className="text-xl font-bold text-slate-900">
              {platforms?.github?.verified ? platforms.github.repos : 0}{' '}
              <span className="text-xs font-normal text-slate-500">repos</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Stars: {platforms?.github?.verified ? platforms.github.stars : 0}
            </div>
          </div>
        </div>

        {/* Platform Progress Comparison Bars */}
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          {[
            {
              label: 'LeetCode Solved (Target 250)',
              value: platforms?.leetcode?.verified ? platforms.leetcode.solvedCount : 0,
              max: 250,
              color: 'bg-amber-500'
            },
            {
              label: 'GeeksforGeeks Solved (Target 150)',
              value: platforms?.gfg?.verified ? platforms.gfg.solvedCount : 0,
              max: 150,
              color: 'bg-emerald-500'
            },
            {
              label: 'Codeforces Rating (Target 1600)',
              value: platforms?.codeforces?.verified ? platforms.codeforces.rating : 0,
              max: 1600,
              color: 'bg-blue-600'
            },
            {
              label: 'GitHub Repositories (Target 15)',
              value: platforms?.github?.verified ? platforms.github.repos : 0,
              max: 15,
              color: 'bg-slate-700'
            }
          ].map((bar) => {
            const pct = Math.min(100, Math.round((bar.value / bar.max) * 100));
            return (
              <div key={bar.label}>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="font-medium text-slate-700">{bar.label}</span>
                  <span className="font-semibold text-slate-900">{bar.value} / {bar.max} ({pct}%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div className={`${bar.color} h-1.5 rounded-full transition-all`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature 14: Streak & Consistency Heatmap */}
      <Heatmap
        days={heatmap?.days || []}
        currentStreak={heatmap?.currentStreak ?? 0}
        longestStreak={heatmap?.longestStreak ?? 0}
      />

      {/* Feature 11: Topic-wise Weak-Area Analysis */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <span>Topic-Wise Weak-Area Analysis</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Diagnostic algorithm identifying low-accuracy and high-revision topics</p>
          </div>
          <span className="text-xs text-slate-500">Ranked by Weakness Index</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {weakAreas.map((w, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border transition-all ${
                w.status === 'Critical Weakness'
                  ? 'bg-rose-50 border-rose-500/30'
                  : w.status === 'Needs Practice'
                  ? 'bg-amber-50 border-amber-500/30'
                  : 'bg-slate-100 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{w.topic}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  w.status === 'Critical Weakness' ? 'bg-rose-50 text-rose-700' :
                  w.status === 'Needs Practice' ? 'bg-amber-50 text-amber-700' :
                  'bg-emerald-50 text-emerald-700'
                }`}>
                  {w.status}
                </span>
              </div>
              <div className="flex items-baseline justify-between text-xs text-slate-500 mt-2">
                <span>
                  {w.solved} / {w.target} Solved ({w.completionPercent}%)
                  {w.leetcodeSolved > 0 && <span className="ml-1 text-[10px] text-amber-700 font-semibold">(LC: {w.leetcodeSolved})</span>}
                </span>
                <span className="font-semibold text-rose-700">Weakness: {w.weaknessScore}/100</span>
              </div>
              <div className="mt-2 p-2 rounded-lg bg-white text-[11px] text-slate-700 border border-slate-200 flex items-center justify-between gap-2">
                <span><strong>Action: </strong> {w.recommendation}</span>
                <a
                  href={getLeetCodeTopicUrl(w.topic)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-blue-600 hover:text-blue-700 font-semibold inline-flex items-center gap-0.5"
                >
                  <span>Practice</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Feature 13: Goal Setting & Milestones */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Target className="w-4 h-4 text-blue-600" />
            <span>Placement Goals & Preparation Milestones</span>
          </h3>
          <span className="text-xs text-slate-500">{goals.filter(g => g.is_completed).length} of {goals.length} Completed</span>
        </div>
        <div className="space-y-3">
          {goals.map((g) => {
            const pct = Math.min(100, Math.round((g.current_count / g.target_count) * 100));
            return (
              <div
                key={g.id}
                className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  g.is_completed ? 'bg-slate-100 border-emerald-500/30 opacity-80' : 'bg-slate-100 border-slate-200'
                }`}
              >
                <div className="flex items-start gap-3 flex-1">
                  <button
                    onClick={() => handleToggleGoal(g)}
                    className={`mt-0.5 p-1 rounded-lg ${g.is_completed ? 'text-emerald-600 bg-emerald-50' : 'text-slate-500 hover:text-slate-900'}`}
                  >
                    <CheckCircle2 className="w-5 h-5 fill-current" />
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold ${g.is_completed ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                        {g.title}
                      </span>
                      <span className="badge badge-purple">{g.category}</span>
                    </div>
                    <div className="mt-2 w-full max-w-md bg-white rounded-full h-1.5 overflow-hidden">
                      <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500">
                      <span>{g.current_count} / {g.target_count} ({pct}%)</span>
                      {g.deadline && <span>• Deadline: {g.deadline}</span>}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteGoal(g.id)}
                  className="p-1 rounded text-slate-500 hover:text-rose-600 self-end sm:self-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature 15: Weekly / Monthly Review Report */}
      {report && (
        <div className="glass-panel p-6 border-indigo-500/30 bg-gradient-to-b  to-indigo-950/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-200 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Monthly Placement Readiness Report</h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Automated student performance evaluation summary for academic advisors</p>
            </div>
            <button
              onClick={handlePrintReport}
              className="btn btn-secondary text-xs py-2 px-3 self-start sm:self-auto"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Export PDF</span>
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-white border border-slate-200 mb-4 text-xs">
            <div>
              <span className="text-slate-500">Student Name:</span>
              <div className="font-bold text-slate-900 mt-0.5">{report.student?.name}</div>
            </div>
            <div>
              <span className="text-slate-500">Roll & Department:</span>
              <div className="font-bold text-slate-900 mt-0.5">{report.student?.rollNumber} ({report.student?.branch})</div>
            </div>
            <div>
              <span className="text-slate-500">Institution:</span>
              <div className="font-bold text-slate-900 mt-0.5">{report.student?.college}</div>
            </div>
            <div>
              <span className="text-slate-500">CGPA:</span>
              <div className="font-bold text-emerald-600 mt-0.5">{report.student?.cgpa} / 10.0</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-center">
            <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">DSA Velocity (Last 30 Days)</span>
              <div className="text-2xl font-black text-blue-600 mt-1">{report.metrics?.problemsSolvedInPeriod} Solved</div>
              <span className="text-[10px] text-slate-500">{report.metrics?.totalHoursStudied} Study Hours Logged</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Mock Interview Benchmark</span>
              <div className="text-2xl font-black text-amber-600 mt-1">{report.metrics?.averageMockRating} / 10</div>
              <span className="text-[10px] text-slate-500">{report.metrics?.mockInterviewsCompleted} Completed Evaluations</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Faculty Guidance Verdict</span>
              <div className="text-sm font-bold text-emerald-600 mt-2">Verified Tier-1 Ready</div>
              <span className="text-[10px] text-slate-500">Dr. Kamta Nath Mishra</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-500/20 text-xs text-emerald-700">
            <strong>System Recommendation: </strong> {report.overallVerdict}
          </div>
        </div>
      )}

      {/* Add Goal Modal */}
      <Modal isOpen={isGoalModalOpen} onClose={() => setIsGoalModalOpen(false)} title="Create Milestone Goal">
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Milestone Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Master 30 Tree & Graph Problems"
              value={newGoal.title}
              onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
              className="form-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={newGoal.category}
                onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
                className="form-select"
              >
                <option value="DSA">DSA</option>
                <option value="Core CS">Core CS</option>
                <option value="Interviews">Interviews</option>
                <option value="Applications">Applications</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Count</label>
              <input
                type="number"
                min="1"
                value={newGoal.target_count}
                onChange={(e) => setNewGoal({ ...newGoal, target_count: parseInt(e.target.value) || 10 })}
                className="form-input"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Deadline</label>
            <input
              type="date"
              value={newGoal.deadline}
              onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
              className="form-input"
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
            <button type="button" onClick={() => setIsGoalModalOpen(false)} className="btn btn-secondary text-xs">Cancel</button>
            <button type="submit" className="btn btn-primary text-xs">Save Milestone</button>
          </div>
        </form>
      </Modal>

      {/* Log Activity Modal */}
      <Modal isOpen={isLogActivityModalOpen} onClose={() => setIsLogActivityModalOpen(false)} title="Log Daily Preparation Activity">
        <form onSubmit={handleLogActivity} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                value={dailyLog.activity_date}
                onChange={(e) => setDailyLog({ ...dailyLog, activity_date: e.target.value })}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Problems Solved</label>
              <input
                type="number"
                min="0"
                value={dailyLog.problems_solved_count}
                onChange={(e) => setDailyLog({ ...dailyLog, problems_solved_count: parseInt(e.target.value) || 0 })}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Minutes Studied</label>
              <input
                type="number"
                min="0"
                value={dailyLog.minutes_studied}
                onChange={(e) => setDailyLog({ ...dailyLog, minutes_studied: parseInt(e.target.value) || 0 })}
                className="form-input"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Notes / Topics Covered</label>
            <textarea
              rows="2"
              value={dailyLog.notes}
              onChange={(e) => setDailyLog({ ...dailyLog, notes: e.target.value })}
              className="form-textarea"
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
            <button type="button" onClick={() => setIsLogActivityModalOpen(false)} className="btn btn-secondary text-xs">Cancel</button>
            <button type="submit" className="btn btn-primary text-xs">Log Daily Activity</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
