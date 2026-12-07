import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { FileText, Plus, Upload, ExternalLink, Trash2, Star, CheckCircle2, Sparkles } from 'lucide-react';
import Modal from '../components/Modal';

export default function ResumePage() {
  const { showToast } = useToast();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    version_name: '',
    target_role: 'Software Development Engineer',
    file_url: '',
    resume_text: '',
    is_primary: true
  });

  const loadResumes = async () => {
    try {
      const data = await api.getResumes();
      setResumes(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast('Failed to load resumes: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResumes();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('File must be under 5 MB', 'error');
      return;
    }

    setForm((prev) => ({
      ...prev,
      version_name: prev.version_name || file.name
    }));

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, file_url: reader.result }));
    };
    reader.readAsDataURL(file);

    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const textReader = new FileReader();
      textReader.onload = () => {
        setForm((prev) => ({ ...prev, resume_text: String(textReader.result || '') }));
      };
      textReader.readAsText(file);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await api.addResume(form);
      const extractedCount = saved?.extracted_skills?.length || 0;
      const addedCount = saved?.added_skills_count || 0;
      if (extractedCount > 0) {
        showToast(
          `Resume analyzed! Extracted ${extractedCount} skills (${addedCount} new added to Profile).`,
          'success'
        );
      } else {
        showToast('Resume saved and analyzed!', 'success');
      }
      setIsModalOpen(false);
      setForm({
        version_name: '',
        target_role: 'Software Development Engineer',
        file_url: '',
        resume_text: '',
        is_primary: true
      });
      loadResumes();
    } catch (err) {
      showToast(err.message || 'Failed to save resume', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExtractSkills = async (id) => {
    try {
      const res = await api.extractResumeSkills(id);
      if (res.totalExtracted > 0) {
        showToast(
          `Extracted ${res.totalExtracted} skills (${res.addedCount} new added to your Profile)!`,
          'success'
        );
      } else {
        showToast('No new recognizable skills found in this resume.', 'info');
      }
    } catch (err) {
      showToast(err.message || 'Failed to extract skills', 'error');
    }
  };

  const handleSetPrimary = async (id) => {
    try {
      await api.setPrimaryResume(id);
      showToast('Primary resume updated', 'success');
      loadResumes();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteResume(id);
      showToast('Resume deleted', 'info');
      loadResumes();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-10 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Resume Manager &amp; ATS Checker</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload your resume PDF or link, manage versions for different roles, and check ATS keyword coverage.
          </p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary text-xs px-4 py-2">
          <Plus className="w-3.5 h-3.5" />
          <span>Add Resume</span>
        </button>
      </div>

      {resumes.length === 0 ? (
        <div className="glass-panel p-10 text-center space-y-3">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="text-sm font-bold text-slate-800">No resumes uploaded yet</div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Upload a PDF resume or paste a Google Drive / Overleaf link, and paste your resume text to see your ATS keyword score.
          </p>
          <button onClick={() => setIsModalOpen(true)} className="btn btn-primary text-xs px-4 py-2">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Your First Resume</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {resumes.map((r) => (
            <div key={r.id} className="glass-panel p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-bold text-slate-900">{r.version_name}</span>
                  {Boolean(r.is_primary) && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> Primary
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-600">Target Role: <strong>{r.target_role}</strong></div>

                {r.matched_keywords && (
                  <div className="text-[11px] text-emerald-700">
                    <strong>Matched Keywords:</strong> {r.matched_keywords}
                  </div>
                )}
                {r.missing_keywords && (
                  <div className="text-[11px] text-slate-500">
                    <strong>Suggested to Add:</strong> {r.missing_keywords}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {r.file_url && (
                    <a
                      href={r.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={r.file_url.startsWith('data:') ? r.version_name : undefined}
                      className="btn btn-secondary text-xs py-1 px-2.5"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>{r.file_url.startsWith('data:') ? 'Download / View File' : 'Open Link'}</span>
                    </a>
                  )}
                  {!r.is_primary && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(r.id)}
                      className="btn btn-secondary text-xs py-1 px-2.5"
                    >
                      <Star className="w-3 h-3 text-amber-500" />
                      <span>Set as Primary</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleExtractSkills(r.id)}
                    className="btn btn-secondary text-xs py-1 px-2.5"
                  >
                    <Sparkles className="w-3 h-3 text-violet-600" />
                    <span>Extract Skills to Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    className="btn btn-danger text-xs py-1 px-2.5"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              <div className="md:text-right shrink-0 p-3 rounded-xl bg-slate-50 border border-slate-200 min-w-[130px]">
                <div className="text-[11px] text-slate-500">ATS Keyword Score</div>
                <div className="text-2xl font-bold text-blue-600 mt-0.5">{r.ats_score ?? 0}%</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Resume & Analyze ATS Keywords">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Upload File (PDF, DOCX, TXT - max 5MB)</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              onChange={handleFileChange}
              className="form-input text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Resume Version Name</label>
            <input
              type="text"
              required
              placeholder="e.g. SDE_Resume_v1.pdf"
              value={form.version_name}
              onChange={(e) => setForm({ ...form, version_name: e.target.value })}
              className="form-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Role</label>
            <input
              type="text"
              value={form.target_role}
              onChange={(e) => setForm({ ...form, target_role: e.target.value })}
              className="form-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Or Resume Link (Google Drive / Overleaf)</label>
            <input
              type="url"
              placeholder="https://drive.google.com/..."
              value={form.file_url?.startsWith('data:') ? '' : form.file_url}
              onChange={(e) => setForm({ ...form, file_url: e.target.value })}
              className="form-input"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Paste Resume Text (for ATS Keyword Score)</label>
            <textarea
              rows="4"
              placeholder="Paste skills, projects, and experience from your resume..."
              value={form.resume_text}
              onChange={(e) => setForm({ ...form, resume_text: e.target.value })}
              className="form-textarea"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={form.is_primary}
              onChange={(e) => setForm({ ...form, is_primary: e.target.checked })}
            />
            <span>Set as primary resume</span>
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary text-xs">Cancel</button>
            <button type="submit" disabled={saving} className="btn btn-primary text-xs">
              {saving ? 'Saving...' : 'Save & Analyze'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
