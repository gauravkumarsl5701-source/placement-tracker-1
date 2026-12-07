import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  UserCircle2,
  GraduationCap,
  Sparkles,
  FileText,
  Github,
  Globe,
  Linkedin,
  Star,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Save
} from 'lucide-react';
import Modal from '../components/Modal';
import AdmissionYearPicker from '../components/AdmissionYearPicker';

export default function ProfilePage() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState({});
  const [academics, setAcademics] = useState({});
  const [skills, setSkills] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [external, setExternal] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncingGithub, setSyncingGithub] = useState(false);
  const [extractingSkills, setExtractingSkills] = useState(false);

  // Modals
  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [newSkill, setNewSkill] = useState({
    skill_name: '',
    category: 'Core CS',
    proficiency: 4
  });

  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [newResume, setNewResume] = useState({
    version_name: 'Resume_v1.pdf',
    target_role: 'Software Development Engineer',
    resume_text: ''
  });

  const loadData = async () => {
    try {
      const [p, a, s, r, ext] = await Promise.all([
        api.getProfile(),
        api.getAcademics(),
        api.getSkills(),
        api.getResumes(),
        api.getExternalProfiles()
      ]);
      setProfile(p);
      setAcademics(a);
      setSkills(s);
      setResumes(r);
      setExternal(ext);
    } catch (err) {
      console.error('Failed to load profile data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([
        api.updateProfile(profile),
        api.updateAcademics(academics),
        api.updateExternalProfiles(external)
      ]);
      showToast('Profile and academic records saved successfully!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      await api.addSkill(newSkill);
      setIsSkillModalOpen(false);
      showToast(`Added skill "${newSkill.skill_name}"!`, 'success');
      setNewSkill({ skill_name: '', category: 'Core CS', proficiency: 4 });
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteSkill = async (id) => {
    try {
      await api.deleteSkill(id);
      showToast('Skill removed', 'info');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleExtractFromResume = async () => {
    setExtractingSkills(true);
    try {
      const res = await api.extractSkillsFromResume();
      if (res.totalExtracted > 0) {
        showToast(
          `Extracted ${res.totalExtracted} skills from ${res.resumeName} (${res.addedCount} new added)!`,
          'success'
        );
        loadData();
      } else {
        showToast('No skills could be extracted from your uploaded resume.', 'info');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setExtractingSkills(false);
    }
  };

  const handleAddResume = async (e) => {
    e.preventDefault();
    try {
      const res = await api.addResume(newResume);
      setIsResumeModalOpen(false);
      const extractedCount = res?.extracted_skills?.length || 0;
      const addedCount = res?.added_skills_count || 0;
      showToast(
        extractedCount > 0
          ? `Resume evaluated! ATS: ${res.ats_score}% • Extracted ${extractedCount} skills (${addedCount} new added)`
          : `Resume evaluated! ATS Score: ${res.ats_score}%`,
        'success'
      );
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSyncGithub = async () => {
    setSyncingGithub(true);
    try {
      const res = await api.syncGithub(external.github_username);
      const p = res.profile || {};
      showToast(`GitHub synced: ${p.github_repos_count ?? 0} Repos, ${p.github_stars_count ?? 0} Stars`, 'success');
      loadData();
    } catch (err) {
      showToast('GitHub sync error: ' + err.message, 'error');
    } finally {
      setSyncingGithub(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Student Profile & Academic Record</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Personal information, CGPA transcripts, skills matrix, ATS resume evaluation, and GitHub integration
          </p>
        </div>
        <button
          onClick={handleSaveProfile}
          disabled={saving}
          className="btn btn-primary text-xs"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
        </button>
      </div>

      {/* Feature 1: Student Profile Management */}
      <div className="glass-panel p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <UserCircle2 className="w-4 h-4 text-blue-600" />
          <span>Student Information</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={profile.full_name || ''}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              className="form-input text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Roll Number</label>
            <input
              type="text"
              value={profile.roll_number || ''}
              onChange={(e) => setProfile({ ...profile, roll_number: e.target.value })}
              className="form-input text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">College / Campus</label>
            <input
              type="text"
              value={profile.college || ''}
              onChange={(e) => setProfile({ ...profile, college: e.target.value })}
              className="form-input text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Department / Branch</label>
            <input
              type="text"
              value={profile.branch || ''}
              onChange={(e) => setProfile({ ...profile, branch: e.target.value })}
              className="form-input text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Year of Admission (Batch Year)</label>
            <AdmissionYearPicker
              batchYear={profile.batch_year || '2022-2026'}
              onChange={(val) => setProfile({ ...profile, batch_year: val })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Placement Role</label>
            <input
              type="text"
              value={profile.target_role || ''}
              onChange={(e) => setProfile({ ...profile, target_role: e.target.value })}
              className="form-input text-xs"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Companies</label>
            <input
              type="text"
              value={profile.target_companies || ''}
              onChange={(e) => setProfile({ ...profile, target_companies: e.target.value })}
              className="form-input text-xs"
            />
          </div>
        </div>
      </div>

      {/* Academic Performance Tracking */}
      <div className="glass-panel p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <span>Academic Transcripts & Semester GPAs</span>
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const list = Array.isArray(academics.semester_gpas) ? [...academics.semester_gpas] : [];
                const nextSem = list.length > 0 ? Math.max(...list.map(s => Number(s.semester) || 0)) + 1 : 1;
                setAcademics({
                  ...academics,
                  semester_gpas: [...list, { semester: nextSem, sgpa: '', credits: 20 }]
                });
              }}
              className="btn btn-secondary text-xs py-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Semester</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
          <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200">
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Cumulative CGPA (0–10)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="10"
              placeholder="0.00"
              value={academics.cgpa ?? ''}
              onChange={(e) => setAcademics({ ...academics, cgpa: e.target.value === '' ? '' : parseFloat(e.target.value) })}
              className="form-input text-base font-bold text-emerald-700 bg-white"
            />
          </div>
          <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200">
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">10th Board %</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              placeholder="0.0"
              value={academics.tenth_percentage ?? ''}
              onChange={(e) => setAcademics({ ...academics, tenth_percentage: e.target.value === '' ? '' : parseFloat(e.target.value) })}
              className="form-input text-base font-bold text-slate-900 bg-white"
            />
          </div>
          <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200">
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">12th Board %</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              placeholder="0.0"
              value={academics.twelfth_percentage ?? ''}
              onChange={(e) => setAcademics({ ...academics, twelfth_percentage: e.target.value === '' ? '' : parseFloat(e.target.value) })}
              className="form-input text-base font-bold text-slate-900 bg-white"
            />
          </div>
          <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200">
            <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Active Backlogs</label>
            <input
              type="number"
              step="1"
              min="0"
              placeholder="0"
              value={academics.active_backlogs ?? ''}
              onChange={(e) => setAcademics({ ...academics, active_backlogs: e.target.value === '' ? '' : parseInt(e.target.value, 10) })}
              className="form-input text-base font-bold text-slate-900 bg-white"
            />
          </div>
        </div>

        {/* Semester GPAs Breakdown */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-700">Semester-by-Semester SGPA Progression</span>
            {Array.isArray(academics.semester_gpas) && academics.semester_gpas.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const valid = academics.semester_gpas.filter(s => Number(s.sgpa) > 0);
                  if (valid.length === 0) return;
                  const totalCreds = valid.reduce((acc, s) => acc + (Number(s.credits) || 20), 0);
                  const weightedSum = valid.reduce((acc, s) => acc + Number(s.sgpa) * (Number(s.credits) || 20), 0);
                  const computed = Number((weightedSum / totalCreds).toFixed(2));
                  setAcademics({ ...academics, cgpa: computed });
                  showToast(`Calculated CGPA: ${computed}`, 'info');
                }}
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-700"
              >
                Auto-calculate CGPA from SGPAs
              </button>
            )}
          </div>

          {(!academics.semester_gpas || academics.semester_gpas.length === 0) ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs text-slate-500">
              No semester GPAs added yet. Click <strong>Add Semester</strong> above to record your semester transcripts.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {academics.semester_gpas.map((s, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-100 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Semester {s.semester}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = academics.semester_gpas.filter((_, i) => i !== idx);
                        setAcademics({ ...academics, semester_gpas: updated });
                      }}
                      className="p-1 rounded text-slate-400 hover:text-rose-600"
                      title="Remove semester"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-500 mb-0.5">SGPA</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        placeholder="0.00"
                        value={s.sgpa ?? ''}
                        onChange={(e) => {
                          const updated = [...academics.semester_gpas];
                          updated[idx] = { ...updated[idx], sgpa: e.target.value === '' ? '' : parseFloat(e.target.value) };
                          setAcademics({ ...academics, semester_gpas: updated });
                        }}
                        className="form-input text-xs py-1 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 mb-0.5">Credits</label>
                      <input
                        type="number"
                        step="1"
                        min="1"
                        placeholder="20"
                        value={s.credits ?? ''}
                        onChange={(e) => {
                          const updated = [...academics.semester_gpas];
                          updated[idx] = { ...updated[idx], credits: e.target.value === '' ? '' : parseInt(e.target.value, 10) };
                          setAcademics({ ...academics, semester_gpas: updated });
                        }}
                        className="form-input text-xs py-1 bg-white"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Feature 3: Skill Profile Matrix */}
      <div className="glass-panel p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-600" />
            <span>Technical & Core CS Skill Matrix</span>
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExtractFromResume}
              disabled={extractingSkills}
              className="btn btn-secondary text-xs py-1.5"
            >
              <FileText className={`w-3.5 h-3.5 text-violet-600 ${extractingSkills ? 'animate-pulse' : ''}`} />
              <span>{extractingSkills ? 'Extracting...' : 'Extract from Resume'}</span>
            </button>
            <button
              onClick={() => setIsSkillModalOpen(true)}
              className="btn btn-secondary text-xs py-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Skill</span>
            </button>
          </div>
        </div>
        {skills.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs text-slate-500">
            No skills added yet. Upload a resume and click <strong>Extract from Resume</strong> or add skills manually.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {skills.map((s) => (
              <div key={s.id} className="p-3 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold text-slate-900">{s.skill_name}</span>
                    {s.notes === 'Extracted from Resume' && (
                      <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-violet-100 text-violet-700">
                        From Resume
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{s.category}</div>
                  <div className="flex items-center gap-1 mt-1 text-amber-600">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${i < s.proficiency ? 'fill-current' : 'text-slate-700'}`}
                      />
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteSkill(s.id)}
                  className="p-1 rounded text-slate-500 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feature 4: Resume Management & ATS Score */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <span>Resume Management & ATS Keyword Analyzer</span>
          </h3>
          <button
            onClick={() => setIsResumeModalOpen(true)}
            className="btn btn-secondary text-xs py-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Upload / Evaluate Resume</span>
          </button>
        </div>
        <div className="space-y-3">
          {resumes.map((r) => (
            <div key={r.id} className="p-4 rounded-xl bg-slate-100 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">{r.version_name}</span>
                  <span className="badge badge-easy">Primary Resume</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Target: {r.target_role}</div>
                {r.matched_keywords && (
                  <div className="mt-2 text-[11px] text-emerald-600">
                    <strong>Matched Keywords:</strong> {r.matched_keywords}
                  </div>
                )}
                {r.missing_keywords && (
                  <div className="mt-1 text-[11px] text-rose-700">
                    <strong>Suggested Keywords to Add:</strong> {r.missing_keywords}
                  </div>
                )}
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-xs text-slate-500">ATS Keyword Score</div>
                <div className="text-3xl font-black text-blue-600 mt-0.5">{r.ats_score}%</div>
                <span className="text-[10px] text-slate-500">Optimized for SDE roles</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Feature 5: Portfolio & GitHub Integration */}
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Github className="w-4 h-4 text-slate-800" />
            <span>Portfolio & GitHub Profile Integration</span>
          </h3>
          <button
            onClick={handleSyncGithub}
            disabled={syncingGithub}
            className="btn btn-secondary text-xs py-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingGithub ? 'animate-spin' : ''}`} />
            <span>{syncingGithub ? 'Syncing...' : 'Sync GitHub Activity'}</span>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Public Repositories</span>
            <div className="text-2xl font-black text-slate-900 mt-1">{external.github_repos_count ?? 0}</div>
            <span className="text-[10px] text-blue-600">Synced from GitHub</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">GitHub Stars Earned</span>
            <div className="text-2xl font-black text-amber-600 mt-1">{external.github_stars_count ?? 0}</div>
            <span className="text-[10px] text-slate-500">Across public repositories</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Annual Commits</span>
            <div className="text-2xl font-black text-emerald-600 mt-1">{external.github_commits_count ?? 0}</div>
            <span className="text-[10px] text-emerald-600">Contribution activity</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">GitHub Username</label>
            <input
              type="text"
              value={external.github_username || ''}
              onChange={(e) => setExternal({ ...external, github_username: e.target.value })}
              className="form-input text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Personal Portfolio URL</label>
            <input
              type="text"
              value={external.portfolio_url || ''}
              onChange={(e) => setExternal({ ...external, portfolio_url: e.target.value })}
              className="form-input text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">LinkedIn Profile</label>
            <input
              type="text"
              value={external.linkedin_url || ''}
              onChange={(e) => setExternal({ ...external, linkedin_url: e.target.value })}
              className="form-input text-xs"
            />
          </div>
        </div>
      </div>

      {/* Add Skill Modal */}
      <Modal isOpen={isSkillModalOpen} onClose={() => setIsSkillModalOpen(false)} title="Add Technical Skill">
        <form onSubmit={handleAddSkill} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Skill Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Distributed Caching (Redis)"
              value={newSkill.skill_name}
              onChange={(e) => setNewSkill({ ...newSkill, skill_name: e.target.value })}
              className="form-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={newSkill.category}
                onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                className="form-select"
              >
                <option value="Core CS">Core CS (OS, DBMS, CN)</option>
                <option value="Language">Programming Language</option>
                <option value="Framework/Tool">Framework / Tool</option>
                <option value="System Design">System Design</option>
                <option value="Aptitude">Aptitude & Reasoning</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Proficiency Level (1 - 5)</label>
              <select
                value={newSkill.proficiency}
                onChange={(e) => setNewSkill({ ...newSkill, proficiency: parseInt(e.target.value) || 3 })}
                className="form-select"
              >
                <option value="1">1 - Beginner</option>
                <option value="2">2 - Basic Knowledge</option>
                <option value="3">3 - Intermediate</option>
                <option value="4">4 - Advanced</option>
                <option value="5">5 - Expert / Production Ready</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
            <button type="button" onClick={() => setIsSkillModalOpen(false)} className="btn btn-secondary text-xs">Cancel</button>
            <button type="submit" className="btn btn-primary text-xs">Save Skill</button>
          </div>
        </form>
      </Modal>

      {/* Add Resume Modal */}
      <Modal isOpen={isResumeModalOpen} onClose={() => setIsResumeModalOpen(false)} title="Add Resume & Analyze ATS Keywords">
        <form onSubmit={handleAddResume} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Resume Version Label</label>
            <input
              type="text"
              required
              placeholder="e.g. SDE_Google_Referral_v3.pdf"
              value={newResume.version_name}
              onChange={(e) => setNewResume({ ...newResume, version_name: e.target.value })}
              className="form-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Role</label>
            <input
              type="text"
              value={newResume.target_role}
              onChange={(e) => setNewResume({ ...newResume, target_role: e.target.value })}
              className="form-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Paste Resume Content / Project Bullet Points</label>
            <textarea
              rows="4"
              placeholder="Paste text from your resume to calculate ATS keyword density..."
              value={newResume.resume_text}
              onChange={(e) => setNewResume({ ...newResume, resume_text: e.target.value })}
              className="form-textarea"
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
            <button type="button" onClick={() => setIsResumeModalOpen(false)} className="btn btn-secondary text-xs">Cancel</button>
            <button type="submit" className="btn btn-primary text-xs">Analyze & Save</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
