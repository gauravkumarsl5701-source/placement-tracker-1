import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  Code2,
  Briefcase,
  Users,
  BarChart3,
  Calendar,
  Clock,
  ArrowUpRight,
  Plus,
  Terminal,
  RefreshCw
} from 'lucide-react';
import Heatmap from '../components/Heatmap';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { getLeetCodeTopicUrl } from '../utils/leetcodeTopics';

export default function DashboardPage({ setActiveTab }) {
  const { showToast } = useToast();
  const { user, setUser } = useAuth();
  const [summary, setSummary] = useState(null);
  const [readiness, setReadiness] = useState(null);
  const [heatmap, setHeatmap] = useState(null);
  const [platforms, setPlatforms] = useState(null);
  const [dsaTopics, setDsaTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [handles, setHandles] = useState({
    leetcode_username: '',
    codeforces_username: '',
    gfg_username: '',
    github_username: ''
  });

  async function loadData() {
    try {
      const [dashData, readyData, mapData, platData, topicsData] = await Promise.all([
        api.getDashboardSummary(),
        api.getReadinessScore(),
        api.getStreakHeatmap(),
        api.getPlatformStats(),
        api.getDsaTopics()
      ]);
      setSummary(dashData);
      setReadiness(readyData);
      setHeatmap(mapData);
      setPlatforms(platData);
      setDsaTopics(Array.isArray(topicsData) ? topicsData : []);
      setHandles({
        leetcode_username: platData?.leetcode?.username || '',
        codeforces_username: platData?.codeforces?.username || '',
        gfg_username: platData?.gfg?.username || '',
        github_username: platData?.github?.username || ''
      });
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleSyncSubmit = async (e) => {
    e.preventDefault();
    setSyncing(true);
    try {
      const res = await api.syncPlatforms(handles);
      await loadData();
      setIsSyncModalOpen(false);
      const syncedList = Object.entries(res.status || {})
        .filter(([, s]) => s === 'synced')
        .map(([k]) => k);
      if (syncedList.length > 0) {
        showToast(`Synced: ${syncedList.join(', ')}`, 'success');
      } else {
        showToast('Profiles saved. Check usernames if stats did not update.', 'info');
      }
    } catch (err) {
      showToast(err.message || 'Sync failed', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleQuickRefresh = async () => {
    setSyncing(true);
    try {
      await api.syncPlatforms();
      await loadData();
      showToast('Coding profiles refreshed!', 'success');
    } catch (err) {
      showToast(err.message || 'Refresh failed', 'error');
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-500">Loading workspace...</p>
        </div>
      </div>
    );
  }

  const hasAnyProfile = Boolean(
    platforms?.leetcode?.username ||
    platforms?.codeforces?.username ||
    platforms?.gfg?.username ||
    platforms?.github?.username
  );

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Simple Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track your DSA progress, coding profiles, applications, and interview prep.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setActiveTab('dsa')}
            className="btn btn-primary text-xs py-2 px-3.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Problem</span>
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className="btn btn-secondary text-xs py-2 px-3.5"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Add Application</span>
          </button>
        </div>
      </div>

      {/* 4 Core KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setActiveTab('dsa')}
          className="glass-panel p-4 cursor-pointer hover:border-blue-300 transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">DSA Solved</span>
            <Code2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {summary?.totalDsaSolved ?? 0} <span className="text-xs font-normal text-slate-500">/ {summary?.totalDsaTarget ?? 365}</span>
          </div>
          <div className="mt-2.5 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-blue-600 h-1.5 rounded-full"
              style={{ width: `${Math.min(100, summary?.dsaProgressPercent ?? 0)}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 mt-2">
            {summary?.dsaProgressPercent ?? 0}% completed
          </div>
        </div>

        <div
          onClick={() => setActiveTab('applications')}
          className="glass-panel p-4 cursor-pointer hover:border-emerald-300 transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Applications</span>
            <Briefcase className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {summary?.totalApplications ?? 0}
          </div>
          <div className="text-[11px] text-slate-500 mt-3">
            {summary?.activeInterviews ?? 0} active rounds • {summary?.offersSecured ?? 0} offers
          </div>
        </div>

        <div
          onClick={() => setActiveTab('interviews')}
          className="glass-panel p-4 cursor-pointer hover:border-violet-300 transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Mock Interviews</span>
            <Users className="w-4 h-4 text-violet-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">
            0 <span className="text-xs font-normal text-slate-500">sessions</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-3">
            Avg rating: 0.0 / 10
          </div>
        </div>

        <div
          onClick={() => setActiveTab('ml')}
          className="glass-panel p-4 cursor-pointer hover:border-blue-300 transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Readiness Score</span>
            <BarChart3 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {readiness?.overallScore ?? 0}%
          </div>
          <div className="mt-2.5 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-600 h-1.5 rounded-full"
              style={{ width: `${readiness?.overallScore ?? 0}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 mt-2">
            {(readiness?.overallScore ?? 0) >= 75 ? 'Dream Tier' : (readiness?.overallScore ?? 0) >= 50 ? 'On Track' : 'Getting Started'}
          </div>
        </div>
      </div>

      {/* Coding Profiles (LeetCode, Codeforces, GFG, GitHub) + Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-600" />
              <span>Coding & Dev Profiles</span>
            </h3>
            <div className="flex items-center gap-2">
              {hasAnyProfile && (
                <button
                  onClick={handleQuickRefresh}
                  disabled={syncing}
                  className="btn btn-secondary text-xs py-1 px-2.5"
                >
                  <RefreshCw className={`w-3 h-3 ${syncing ? 'animate-spin' : ''}`} />
                  <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
                </button>
              )}
              <button
                onClick={() => setActiveTab('sync')}
                className="btn btn-primary text-xs py-1 px-3"
              >
                <span>{hasAnyProfile ? 'Verify & Sync' : 'Verify Profiles'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* LeetCode */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-amber-700">LeetCode</span>
                {platforms?.leetcode?.verified && <span className="text-[10px] font-semibold text-emerald-700">Verified</span>}
              </div>
              {platforms?.leetcode?.verified ? (
                <>
                  <div className="text-lg font-bold text-slate-900">
                    {platforms.leetcode.solvedCount} <span className="text-xs font-normal text-slate-500">solved</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Rating: {platforms.leetcode.rating}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-1">@{platforms.leetcode.username}</div>
                </>
              ) : (
                <div className="py-2">
                  <div className="text-xs text-slate-400 mb-2">Not verified</div>
                  <button onClick={() => setActiveTab('sync')} className="text-[11px] font-semibold text-blue-600 hover:underline">
                    Verify LeetCode →
                  </button>
                </div>
              )}
            </div>

            {/* Codeforces */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-blue-700">Codeforces</span>
                {platforms?.codeforces?.verified && <span className="text-[10px] font-semibold text-emerald-700">Verified</span>}
              </div>
              {platforms?.codeforces?.verified ? (
                <>
                  <div className="text-lg font-bold text-slate-900">
                    {platforms.codeforces.rating} <span className="text-xs font-normal text-slate-500">rating</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {platforms.codeforces.rank}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-1">@{platforms.codeforces.username}</div>
                </>
              ) : (
                <div className="py-2">
                  <div className="text-xs text-slate-400 mb-2">Not verified</div>
                  <button onClick={() => setActiveTab('sync')} className="text-[11px] font-semibold text-blue-600 hover:underline">
                    Verify Codeforces →
                  </button>
                </div>
              )}
            </div>

            {/* GeeksforGeeks */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-emerald-700">GeeksforGeeks</span>
                {platforms?.gfg?.verified && <span className="text-[10px] font-semibold text-emerald-700">Verified</span>}
              </div>
              {platforms?.gfg?.verified ? (
                <>
                  <div className="text-lg font-bold text-slate-900">
                    {platforms.gfg.solvedCount} <span className="text-xs font-normal text-slate-500">solved</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Score: {platforms.gfg.score}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-1">@{platforms.gfg.username}</div>
                </>
              ) : (
                <div className="py-2">
                  <div className="text-xs text-slate-400 mb-2">Not verified</div>
                  <button onClick={() => setActiveTab('sync')} className="text-[11px] font-semibold text-blue-600 hover:underline">
                    Verify GFG →
                  </button>
                </div>
              )}
            </div>

            {/* GitHub */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-800">GitHub</span>
                {platforms?.github?.verified && <span className="text-[10px] font-semibold text-emerald-700">Verified</span>}
              </div>
              {platforms?.github?.verified ? (
                <>
                  <div className="text-lg font-bold text-slate-900">
                    {platforms.github.repos} <span className="text-xs font-normal text-slate-500">repos</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Stars: {platforms.github.stars}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-1">@{platforms.github.username}</div>
                </>
              ) : (
                <div className="py-2">
                  <div className="text-xs text-slate-400 mb-2">Not verified</div>
                  <button onClick={() => setActiveTab('sync')} className="text-[11px] font-semibold text-blue-600 hover:underline">
                    Verify GitHub →
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* DSA Topic Progress on Dashboard */}
          <div className="mt-6 pt-5 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-blue-600" />
                <span>DSA Topic Progress</span>
              </h4>
              <button
                onClick={() => setActiveTab('dsa')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-0.5"
              >
                <span>Open DSA Tracker</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            {dsaTopics.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {dsaTopics.slice(0, 6).map((t) => {
                  const pct = t.target_problems > 0 ? Math.min(100, Math.round((t.solved_problems / t.target_problems) * 100)) : 0;
                  return (
                    <a
                      key={t.id}
                      href={getLeetCodeTopicUrl(t.topic_name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-3 rounded-lg bg-slate-50 border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition-all group"
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-slate-800 group-hover:text-blue-700 truncate pr-2">{t.topic_name}</span>
                        <span className="text-slate-500 shrink-0">{t.solved_problems} / {t.target_problems}</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </a>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs text-slate-500 text-center py-4">
                No DSA topics found. Click Open DSA Tracker to add topics.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-600" />
                <span>Upcoming Deadlines</span>
              </h3>
              <button
                onClick={() => setActiveTab('applications')}
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
              >
                Manage
              </button>
            </div>
            <div className="space-y-2.5">
              {(summary?.upcomingDeadlines || []).length > 0 ? (
                summary.upcomingDeadlines.map((d, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-900">{d.company_name}</div>
                      <div className="text-[11px] text-slate-600">{d.role}</div>
                      <div className="flex items-center gap-1.5 mt-1 text-[11px] text-amber-700">
                        <Clock className="w-3 h-3 text-amber-600" />
                        <span>{d.interview_date ? `Interview: ${d.interview_date}` : d.oa_date ? `OA: ${d.oa_date}` : `Deadline: ${d.deadline_date}`}</span>
                      </div>
                    </div>
                    <span className="badge badge-blue">{d.status}</span>
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-500 text-center py-6">No upcoming deadlines yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Heatmap & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Heatmap
            days={heatmap?.days || []}
            currentStreak={heatmap?.currentStreak ?? 0}
            longestStreak={heatmap?.longestStreak ?? 0}
          />
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Code2 className="w-4 h-4 text-blue-600" />
              <span>Recent Solved</span>
            </h3>
            <button
              onClick={() => setActiveTab('dsa')}
              className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {(summary?.recentActivity || []).length > 0 ? (
              summary.recentActivity.map((q, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-slate-900">{q.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {q.topic} • {q.platform}
                    </div>
                  </div>
                  <span className={`badge ${
                    q.difficulty === 'Hard' ? 'badge-hard' : q.difficulty === 'Medium' ? 'badge-medium' : 'badge-easy'
                  }`}>
                    {q.difficulty}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-xs text-slate-500 text-center py-8">
                No solved problems logged yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Connect & Sync Modal */}
      <Modal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        title="Connect & Sync Coding Profiles"
      >
        <form onSubmit={handleSyncSubmit} className="space-y-4">
          <p className="text-xs text-slate-500">
            Enter your usernames below to fetch your live solved counts, ratings, and repositories. Leave any field blank to skip it.
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">LeetCode Username</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. tourist"
              value={handles.leetcode_username}
              onChange={(e) => setHandles({ ...handles, leetcode_username: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Codeforces Handle</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. tourist"
              value={handles.codeforces_username}
              onChange={(e) => setHandles({ ...handles, codeforces_username: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">GeeksforGeeks Username</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. your_gfg_handle"
              value={handles.gfg_username}
              onChange={(e) => setHandles({ ...handles, gfg_username: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">GitHub Username</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. torvalds"
              value={handles.github_username}
              onChange={(e) => setHandles({ ...handles, github_username: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsSyncModalOpen(false)}
              className="btn btn-secondary text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={syncing}
              className="btn btn-primary text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing...' : 'Save & Sync'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
