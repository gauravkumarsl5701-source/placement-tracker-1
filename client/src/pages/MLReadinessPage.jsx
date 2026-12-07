import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { RefreshCw, CheckCircle2, AlertCircle, Building2, ArrowRight } from 'lucide-react';

export default function MLReadinessPage({ setActiveTab }) {
  const [readiness, setReadiness] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [companyRecs, setCompanyRecs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [readyData, recData, compData] = await Promise.all([
        api.getReadinessScore(),
        api.getRecommendations(),
        api.getCompanyRecommendations()
      ]);
      setReadiness(readyData);
      setRecommendations(recData || []);
      setCompanyRecs(compData || []);
    } catch (err) {
      console.error('Failed to load readiness data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const score = readiness?.overallScore ?? 0;
  const statusLabel = score >= 75 ? 'Placement Ready' : score >= 50 ? 'On Track' : 'Getting Started';
  const statusStyle = score >= 75 ? 'badge-easy' : score >= 50 ? 'badge-blue' : 'badge-medium';

  const labelMap = {
    dsa: 'DSA & Problem Solving',
    academics: 'Academics (CGPA)',
    coreCs: 'Core CS Subjects',
    projects: 'Projects & GitHub',
    interviews: 'Mock Interviews',
    resumeSkills: 'Resume & Tech Skills',
    consistencyAndAptitude: 'Consistency & Aptitude',
    aptitude: 'Aptitude & Reasoning'
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-5xl">
      {/* Simple Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Readiness Score</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            A simple overview of how prepared you are across key placement areas.
          </p>
        </div>
        <button onClick={loadData} className="btn btn-secondary text-xs py-2 px-3">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Overall Score + Area Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">Overall Score</span>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-4xl font-bold text-slate-900">{score}%</span>
              <span className={`badge ${statusStyle}`}>{statusLabel}</span>
            </div>
            <div className="mt-4 w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${Math.min(100, score)}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-3">
              Your score updates automatically as you log DSA problems, sync profiles, add academics, and complete mocks.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('dsa')}
            className="mt-6 btn btn-primary text-xs w-full justify-center"
          >
            <span>Improve Score in DSA Tracker</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="lg:col-span-2 glass-panel p-6">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Score Breakdown</h3>
          <div className="space-y-3.5">
            {readiness?.components && Object.entries(readiness.components).map(([key, comp]) => {
              const pct = comp.max > 0 ? Math.min(100, Math.round((comp.score / comp.max) * 100)) : 0;
              return (
                <div key={key}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-700">{labelMap[key] || key}</span>
                    <span className="text-slate-500">
                      <strong className="text-slate-900">{comp.score}</strong> / {comp.max} pts ({comp.weight})
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full ${pct >= 70 ? 'bg-emerald-500' : pct >= 40 ? 'bg-blue-600' : 'bg-amber-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Simple Next Steps & Matching Roles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-blue-600" />
            <span>Recommended Next Steps</span>
          </h3>
          {recommendations.length > 0 ? (
            <div className="space-y-2.5">
              {recommendations.slice(0, 4).map((rec, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{rec.title || rec.area}</span>
                    {rec.priority && <span className="badge badge-blue">{rec.priority}</span>}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{rec.description || rec.action}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-slate-500 py-6 text-center">
              Start logging problems and updating your profile to get personalized tips.
            </div>
          )}
        </div>

        <div className="glass-panel p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-600" />
            <span>Target Roles Fit</span>
          </h3>
          {companyRecs.length > 0 ? (
            <div className="space-y-2.5">
              {companyRecs.slice(0, 4).map((c, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{c.company || c.tier}</div>
                    <div className="text-[11px] text-slate-500">{c.role || c.reason}</div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {c.matchPercent ? `${c.matchPercent}% Fit` : c.status || 'Eligible'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-slate-500 py-6 text-center">
              Complete your profile and DSA practice to see matching roles.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
