import React, { useState, useEffect, useRef, useCallback } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  Briefcase,
  Plus,
  LayoutGrid,
  List,
  Calendar,
  Clock,
  Building2,
  DollarSign,
  FileText,
  Trash2,
  CheckCircle2,
  Filter,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  GripVertical,
  MessageCircle
} from 'lucide-react';
import Modal from '../components/Modal';
import PrepChatbot from '../components/PrepChatbot';

// ── KanbanColumn: reliable drag-and-drop + dropdown move ──
function KanbanColumn({
  stage, stageApps, isDropTarget, stages, draggedAppId,
  draggedAppIdRef, setDraggedAppId, setDragOverStage,
  handleUpdateStatus, handleStepStage, setSelectedJdApp, applications
}) {
  const colRef = useRef(null);
  const dragCounter = useRef(0);

  const onColumnDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onColumnDragEnter = useCallback((e) => {
    e.preventDefault();
    dragCounter.current++;
    setDragOverStage(stage);
  }, [stage, setDragOverStage]);

  const onColumnDragLeave = useCallback((e) => {
    e.preventDefault();
    dragCounter.current--;
    if (dragCounter.current <= 0) {
      dragCounter.current = 0;
      setDragOverStage(null);
    }
  }, [setDragOverStage]);

  const onColumnDrop = useCallback((e) => {
    e.preventDefault();
    dragCounter.current = 0;
    setDragOverStage(null);
    const appId = e.dataTransfer.getData('text/plain') || String(draggedAppIdRef.current || '');
    draggedAppIdRef.current = null;
    setDraggedAppId(null);
    if (!appId) return;
    const movedApp = applications.find(a => String(a.id) === String(appId));
    if (movedApp && movedApp.status !== stage) {
      handleUpdateStatus(movedApp.id, stage);
    }
  }, [stage, draggedAppIdRef, setDraggedAppId, applications, handleUpdateStatus, setDragOverStage]);

  return (
    <div
      ref={colRef}
      onDragOver={onColumnDragOver}
      onDragEnter={onColumnDragEnter}
      onDragLeave={onColumnDragLeave}
      onDrop={onColumnDrop}
      className={`glass-panel p-3 min-h-[450px] transition-colors ${
        isDropTarget ? 'bg-blue-50/70 border-blue-400 ring-2 ring-blue-200' : 'bg-white border-slate-200'
      }`}
    >
      {/* Column header */}
      <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-200">
        <span className="text-xs font-bold text-slate-800">{stage}</span>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-semibold">
          {stageApps.length}
        </span>
      </div>

      {/* Cards */}
      <div className="space-y-2.5">
        {stageApps.map((app) => (
          <KanbanCard
            key={app.id}
            app={app}
            stages={stages}
            draggedAppId={draggedAppId}
            draggedAppIdRef={draggedAppIdRef}
            setDraggedAppId={setDraggedAppId}
            setDragOverStage={setDragOverStage}
            handleUpdateStatus={handleUpdateStatus}
            handleStepStage={handleStepStage}
            setSelectedJdApp={setSelectedJdApp}
          />
        ))}

        {stageApps.length === 0 && (
          <div className="text-[11px] text-slate-400 text-center py-10 border-2 border-dashed border-slate-200 rounded-xl">
            Drag & drop here
          </div>
        )}
      </div>
    </div>
  );
}

// ── KanbanCard: each application card ──
function KanbanCard({
  app, stages, draggedAppId, draggedAppIdRef,
  setDraggedAppId, setDragOverStage,
  handleUpdateStatus, handleStepStage, setSelectedJdApp
}) {
  const [showMoveMenu, setShowMoveMenu] = useState(false);
  const moveRef = useRef(null);

  // Close menu on outside click
  useEffect(() => {
    if (!showMoveMenu) return;
    const handler = (e) => {
      if (moveRef.current && !moveRef.current.contains(e.target)) {
        setShowMoveMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showMoveMenu]);

  return (
    <div
      draggable
      onDragStart={(e) => {
        draggedAppIdRef.current = app.id;
        setDraggedAppId(app.id);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(app.id));
      }}
      onDragEnd={() => {
        draggedAppIdRef.current = null;
        setDraggedAppId(null);
        setDragOverStage(null);
      }}
      className={`p-3 rounded-xl bg-slate-100 border border-slate-200 hover:border-blue-400 transition-all shadow-sm group cursor-grab active:cursor-grabbing ${
        draggedAppId === app.id ? 'opacity-40 scale-95' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-1.5">
          <GripVertical className="w-3 h-3 text-slate-300 mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-xs font-bold text-slate-900">{app.company_name}</div>
            <div className="text-[11px] text-slate-500 font-medium truncate max-w-[120px]">{app.role}</div>
          </div>
        </div>
        <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold bg-slate-200 text-slate-700">
          {app.application_type}
        </span>
      </div>

      <div className="mt-2 text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
        <DollarSign className="w-3 h-3 text-emerald-600" />
        <span>{app.stipend_ctc}</span>
      </div>

      {/* Move To dropdown - reliable way to change stage */}
      <div className="mt-2 relative" ref={moveRef}>
        <button
          onClick={(e) => { e.stopPropagation(); setShowMoveMenu(!showMoveMenu); }}
          onMouseDown={(e) => e.stopPropagation()}
          className="w-full text-[10px] font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg px-2 py-1 flex items-center justify-center gap-1 transition-colors"
        >
          <ArrowRight className="w-3 h-3" />
          <span>Move to…</span>
        </button>
        {showMoveMenu && (
          <div className="absolute left-0 right-0 bottom-full mb-1 bg-white rounded-lg shadow-lg border border-slate-200 z-50 py-1 overflow-hidden">
            {stages.filter(s => s !== app.status).map(s => (
              <button
                key={s}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMoveMenu(false);
                  handleUpdateStatus(app.id, s);
                }}
                onMouseDown={(e) => e.stopPropagation()}
                className="w-full text-left px-3 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between text-[10px]">
        <button
          onClick={(e) => { e.stopPropagation(); setSelectedJdApp(app); }}
          onMouseDown={(e) => e.stopPropagation()}
          className="text-blue-600 hover:text-blue-700 flex items-center gap-1 font-semibold"
        >
          <FileText className="w-3 h-3" />
          <span>JD</span>
        </button>

        {/* Fast stage step buttons */}
        <div className="flex items-center gap-1">
          <button
            title="Move to Previous Stage"
            disabled={stages.indexOf(app.status) === 0}
            onClick={(e) => { e.stopPropagation(); handleStepStage(app, -1); }}
            onMouseDown={(e) => e.stopPropagation()}
            className="p-1 rounded bg-white border border-slate-200 text-slate-500 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3 h-3" />
          </button>
          <button
            title="Advance to Next Stage"
            disabled={stages.indexOf(app.status) === stages.length - 1}
            onClick={(e) => { e.stopPropagation(); handleStepStage(app, 1); }}
            onMouseDown={(e) => e.stopPropagation()}
            className="p-1 rounded bg-indigo-600/30 border border-indigo-500/40 text-blue-700 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ApplicationsPage() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [deadlines, setDeadlines] = useState([]);
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'list'
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [selectedJdApp, setSelectedJdApp] = useState(null);
  const [draggedAppId, setDraggedAppId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const draggedAppIdRef = useRef(null);

  const [newApp, setNewApp] = useState({
    company_name: '',
    role: 'Software Development Engineer',
    stipend_ctc: '30 - 45 LPA',
    location: 'Bangalore / Hyderabad',
    tier: 'Tier 1 - Dream',
    application_type: 'On-Campus',
    status: 'Applied',
    applied_date: new Date().toISOString().split('T')[0],
    deadline_date: '',
    oa_date: '',
    interview_date: '',
    job_description: '',
    eligibility_criteria: 'Min 7.5 CGPA, 0 backlogs',
    notes: ''
  });

  const stages = ['Applied', 'OA Scheduled', 'Technical Round', 'HR Round', 'Offered', 'Rejected'];

  const loadData = async () => {
    try {
      const [appsData, statsData, deadData] = await Promise.all([
        api.getApplications(),
        api.getApplicationStats(),
        api.getDeadlines()
      ]);
      setApplications(appsData);
      setStats(statsData);
      setDeadlines(deadData);
    } catch (err) {
      console.error('Failed to load applications data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateApp = async (e) => {
    e.preventDefault();
    try {
      await api.addApplication(newApp);
      setIsAddModalOpen(false);
      showToast(`Added application for ${newApp.company_name}!`, 'success');
      setNewApp({
        company_name: '',
        role: 'Software Development Engineer',
        stipend_ctc: '30 - 45 LPA',
        location: 'Bangalore / Hyderabad',
        tier: 'Tier 1 - Dream',
        application_type: 'On-Campus',
        status: 'Applied',
        applied_date: new Date().toISOString().split('T')[0],
        deadline_date: '',
        oa_date: '',
        interview_date: '',
        job_description: '',
        eligibility_criteria: 'Min 7.5 CGPA, 0 backlogs',
        notes: ''
      });
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    setApplications(prev =>
      prev.map(a => String(a.id) === String(appId) ? { ...a, status: newStatus } : a)
    );
    try {
      await api.updateApplication(appId, { status: newStatus });
      showToast(`Moved stage to "${newStatus}"`, 'success');
      loadData();
    } catch (err) {
      showToast('Stage update failed: ' + err.message, 'error');
      loadData();
    }
  };

  const handleStepStage = async (app, delta) => {
    const currentIdx = stages.indexOf(app.status);
    const nextIdx = currentIdx + delta;
    if (nextIdx >= 0 && nextIdx < stages.length) {
      const nextStage = stages[nextIdx];
      await handleUpdateStatus(app.id, nextStage);
    }
  };

  const handleDeleteApp = async (appId) => {
    try {
      await api.deleteApplication(appId);
      showToast('Application record removed', 'info');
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
          <h2 className="text-xl font-extrabold text-slate-900">Placement Applications Pipeline</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Job and internship tracker, company stages, deadline alerts, job description archives, and conversion metrics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${viewMode === 'kanban' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'
                }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${viewMode === 'list' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'
                }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List Table</span>
            </button>
          </div>
          <button
            onClick={() => setIsChatOpen(true)}
            className="btn btn-secondary text-xs"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Quick Add Chat</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="btn btn-primary text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Application</span>
          </button>
        </div>
      </div>

      {/* Feature 20: Application Funnel Statistics & Conversion Ratio */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-emerald-600" />
            <span>Application Conversion Funnel</span>
          </h3>
          <span className="text-xs font-semibold text-emerald-600">
            Offer Conversion Rate: {stats?.conversionRate || 33.3}%
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(stats?.funnel || []).map((step, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-center">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{step.stage}</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{step.count}</div>
              <div className="text-[11px] text-blue-600 font-medium mt-0.5">{step.percentage}% of applied</div>
            </div>
          ))}
        </div>
      </div>

      {/* Feature 18: Deadline Reminders Alert Strip */}
      {deadlines.length > 0 && (
        <div className="glass-panel p-4 border-amber-500/20 bg-amber-950/10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>Upcoming Urgent Dates & Test Slots</span>
            </div>
            <span className="text-[11px] text-slate-500">{deadlines.length} scheduled dates</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {deadlines.map((d) => (
              <div
                key={d.id}
                className={`flex-shrink-0 p-2.5 rounded-xl border text-xs min-w-[210px] ${d.isUrgent
                    ? 'bg-rose-50 border-rose-500/30 text-rose-200'
                    : 'bg-slate-100 border-slate-200 text-slate-700'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{d.company_name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${d.isUrgent ? 'bg-rose-50 text-rose-700' : 'bg-slate-700 text-slate-700'
                    }`}>
                    {d.daysLeft >= 0 ? `${d.daysLeft}d left` : 'Passed'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">{d.eventType}</div>
                <div className="text-[11px] font-semibold text-amber-700 mt-1">{d.nearestEventDate}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feature 16 & 17: Kanban Board View */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5 items-start">
          {stages.map((stage) => {
            const stageApps = applications.filter(a => a.status === stage);
            const isDropTarget = dragOverStage === stage;
            return (
              <KanbanColumn
                key={stage}
                stage={stage}
                stageApps={stageApps}
                isDropTarget={isDropTarget}
                stages={stages}
                draggedAppId={draggedAppId}
                draggedAppIdRef={draggedAppIdRef}
                setDraggedAppId={setDraggedAppId}
                setDragOverStage={setDragOverStage}
                handleUpdateStatus={handleUpdateStatus}
                handleStepStage={handleStepStage}
                setSelectedJdApp={setSelectedJdApp}
                applications={applications}
              />
            );
          })}
        </div>
      ) : (
        /* Table List View */
        <div className="glass-panel p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                <tr>
                  <th className="py-2.5 px-4 rounded-l-lg">Company</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">CTC / Stipend</th>
                  <th className="py-2.5 px-3">Tier</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Current Status</th>
                  <th className="py-2.5 px-3">Applied On</th>
                  <th className="py-2.5 px-4 rounded-r-lg text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-100 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">{app.company_name}</td>
                    <td className="py-3 px-3 text-slate-700">{app.role}</td>
                    <td className="py-3 px-3 text-emerald-600 font-semibold">{app.stipend_ctc}</td>
                    <td className="py-3 px-3">
                      <span className="badge badge-purple">{app.tier}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-500">{app.application_type}</td>
                    <td className="py-3 px-3">
                      <span className={`badge ${app.status === 'Offered' ? 'badge-easy' :
                          app.status === 'Rejected' ? 'badge-hard' :
                            'badge-blue'
                        }`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500">{app.applied_date}</td>
                    <td className="py-3 px-4 text-right flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedJdApp(app)}
                        className="p-1 rounded text-slate-500 hover:text-slate-900"
                        title="View Job Description"
                      >
                        <FileText className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteApp(app.id)}
                        className="p-1 rounded text-slate-500 hover:text-rose-600"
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
      )}

      {/* Feature 19: Job Description Storage & Details Modal */}
      <Modal
        isOpen={!!selectedJdApp}
        onClose={() => setSelectedJdApp(null)}
        title={`Job Description & Criteria: ${selectedJdApp?.company_name}`}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 border border-slate-200">
            <div>
              <div className="text-xs font-bold text-slate-900">{selectedJdApp?.role}</div>
              <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">{selectedJdApp?.stipend_ctc}</div>
            </div>
            <span className="badge badge-blue">{selectedJdApp?.status}</span>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-700 mb-1">Eligibility Criteria</h4>
            <div className="p-3 rounded-xl bg-slate-100 text-xs text-slate-700 border border-slate-200">
              {selectedJdApp?.eligibility_criteria || 'Minimum 7.5 CGPA in B.Tech CSE/IT, no active backlogs.'}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-700 mb-1">Job Description & Skill Requirements</h4>
            <div className="p-3 rounded-xl bg-slate-100 text-xs text-slate-700 border border-slate-200 whitespace-pre-wrap leading-relaxed">
              {selectedJdApp?.job_description || 'Strong problem solving skills, proficiency in Data Structures and Algorithms, C++/Java/Python, scalable backend services, and clean object-oriented architecture.'}
            </div>
          </div>

          {selectedJdApp?.notes && (
            <div>
              <h4 className="text-xs font-bold text-slate-700 mb-1">Interview & Referral Notes</h4>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-500/20 text-xs text-amber-200">
                {selectedJdApp.notes}
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Add Application Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Job / Internship Application"
      >
        <form onSubmit={handleCreateApp} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Adobe"
                value={newApp.company_name}
                onChange={(e) => setNewApp({ ...newApp, company_name: e.target.value })}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
              <input
                type="text"
                required
                placeholder="e.g. MTS-1"
                value={newApp.role}
                onChange={(e) => setNewApp({ ...newApp, role: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">CTC / Stipend</label>
              <input
                type="text"
                placeholder="e.g. 40 LPA"
                value={newApp.stipend_ctc}
                onChange={(e) => setNewApp({ ...newApp, stipend_ctc: e.target.value })}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tier Category</label>
              <select
                value={newApp.tier}
                onChange={(e) => setNewApp({ ...newApp, tier: e.target.value })}
                className="form-select"
              >
                <option value="Tier 1 - Super Dream">Tier 1 - Super Dream (40+ LPA)</option>
                <option value="Tier 1 - Dream">Tier 1 - Dream (25 - 40 LPA)</option>
                <option value="Tier 2 - Core">Tier 2 - Core Product (12 - 25 LPA)</option>
                <option value="Tier 3 - Mass/Core">Tier 3 - Mass / Regular (6 - 12 LPA)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Application Type</label>
              <select
                value={newApp.application_type}
                onChange={(e) => setNewApp({ ...newApp, application_type: e.target.value })}
                className="form-select"
              >
                <option value="On-Campus">On-Campus Drive</option>
                <option value="Off-Campus">Off-Campus Career Portal</option>
                <option value="Referral">Alumni Referral</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Current Status</label>
              <select
                value={newApp.status}
                onChange={(e) => setNewApp({ ...newApp, status: e.target.value })}
                className="form-select"
              >
                {stages.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Deadline Date</label>
              <input
                type="date"
                value={newApp.deadline_date}
                onChange={(e) => setNewApp({ ...newApp, deadline_date: e.target.value })}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">OA Date</label>
              <input
                type="date"
                value={newApp.oa_date}
                onChange={(e) => setNewApp({ ...newApp, oa_date: e.target.value })}
                className="form-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Interview Date</label>
              <input
                type="date"
                value={newApp.interview_date}
                onChange={(e) => setNewApp({ ...newApp, interview_date: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Job Description & Responsibilities</label>
            <textarea
              rows="3"
              placeholder="Paste requirements and stack from job description..."
              value={newApp.job_description}
              onChange={(e) => setNewApp({ ...newApp, job_description: e.target.value })}
              className="form-textarea"
            />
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
              Save Application
            </button>
          </div>
        </form>
      </Modal>

      <PrepChatbot
        mode="application"
        isOpen={isChatOpen}
        onToggle={setIsChatOpen}
        onSuccess={loadData}
      />
    </div>
  );
}
