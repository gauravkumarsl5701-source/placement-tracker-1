import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { RefreshCw, CheckCircle2, AlertCircle, Code2, Terminal, Github, BookOpen, Copy, Check, ShieldCheck } from 'lucide-react';

export default function SyncProfilesPage() {
  const { showToast } = useToast();
  const [platforms, setPlatforms] = useState(null);
  const [handles, setHandles] = useState({
    leetcode_username: '',
    codeforces_username: '',
    gfg_username: '',
    github_username: ''
  });
  const [syncStatus, setSyncStatus] = useState({});
  const [loading, setLoading] = useState(true);
  const [syncingKey, setSyncingKey] = useState(null);
  const [copied, setCopied] = useState(false);

  async function loadPlatforms() {
    try {
      const data = await api.getPlatformStats();
      setPlatforms(data);
      setHandles({
        leetcode_username: data?.leetcode?.username || '',
        codeforces_username: data?.codeforces?.username || '',
        gfg_username: data?.gfg?.username || '',
        github_username: data?.github?.username || ''
      });
    } catch (err) {
      showToast('Failed to load profiles: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPlatforms();
  }, []);

  const verificationCode = platforms?.verificationCode || '';

  const copyCode = () => {
    if (!verificationCode) return;
    navigator.clipboard.writeText(verificationCode);
    setCopied(true);
    showToast('Verification code copied!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const verifyPlatform = async (platformKey, whereHint) => {
    const fieldMap = {
      leetcode: 'leetcode_username',
      codeforces: 'codeforces_username',
      gfg: 'gfg_username',
      github: 'github_username'
    };
    const field = fieldMap[platformKey];
    const username = handles[field]?.trim();
    if (!username) {
      showToast(`Please enter a ${platformKey} username first.`, 'error');
      return;
    }

    setSyncingKey(platformKey);
    try {
      const res = await api.syncPlatforms({ platform: platformKey, [field]: username });
      setSyncStatus((prev) => ({ ...prev, ...(res.status || {}) }));
      await loadPlatforms();
      const st = res.status?.[platformKey];
      if (st === 'synced') {
        showToast(`${platformKey.toUpperCase()} verified and synced!`, 'success');
      } else if (st === 'code_not_found') {
        showToast(`Code "${verificationCode}" not found in your ${platformKey} ${whereHint}. Add it and click Verify.`, 'error');
      } else {
        showToast(`${platformKey.toUpperCase()} username "${username}" not found.`, 'error');
      }
    } catch (err) {
      showToast(err.message || 'Verification failed', 'error');
    } finally {
      setSyncingKey(null);
    }
  };

  const handleVerifyAll = async () => {
    setSyncingKey('all');
    try {
      const res = await api.syncPlatforms(handles);
      setSyncStatus(res.status || {});
      await loadPlatforms();
      const synced = Object.entries(res.status || {})
        .filter(([, s]) => s === 'synced')
        .map(([k]) => k.toUpperCase());
      const missingCode = Object.entries(res.status || {})
        .filter(([, s]) => s === 'code_not_found')
        .map(([k]) => k.toUpperCase());

      if (synced.length > 0 && missingCode.length === 0) {
        showToast(`Verified & synced: ${synced.join(', ')}`, 'success');
      } else if (missingCode.length > 0) {
        showToast(`Add code ${verificationCode} to bio/description for: ${missingCode.join(', ')}`, 'error');
      } else {
        showToast('No platforms verified. Check your usernames and verification code.', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Sync failed', 'error');
    } finally {
      setSyncingKey(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const renderBadge = (key, isVerified) => {
    const st = syncStatus[key];
    if (st === 'code_not_found') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
          <AlertCircle className="w-3 h-3" /> Code not in bio
        </span>
      );
    }
    if (st === 'not_found' || st === 'error') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
          <AlertCircle className="w-3 h-3" /> Not found
        </span>
      );
    }
    if (isVerified) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
          <CheckCircle2 className="w-3 h-3" /> Verified
        </span>
      );
    }
    return <span className="text-[11px] font-medium text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">Not verified</span>;
  };

  const cards = [
    {
      key: 'leetcode',
      title: 'LeetCode',
      field: 'leetcode_username',
      placeholder: 'e.g. neal_wu',
      whereHint: 'About Me / Summary',
      instruction: 'Paste the code into Profile → Edit Profile → Summary / About Me',
      icon: Code2,
      iconColor: 'text-amber-600',
      verified: platforms?.leetcode?.verified,
      stat1: `${platforms?.leetcode?.solvedCount ?? 0} Solved`,
      stat2: `Contest Rating: ${platforms?.leetcode?.rating ?? 0}`
    },
    {
      key: 'codeforces',
      title: 'Codeforces',
      field: 'codeforces_username',
      placeholder: 'e.g. tourist',
      whereHint: 'Organization field',
      instruction: 'Paste the code into Settings → Social → Organization (or Name)',
      icon: Terminal,
      iconColor: 'text-blue-600',
      verified: platforms?.codeforces?.verified,
      stat1: `${platforms?.codeforces?.rating ?? 0} Rating`,
      stat2: platforms?.codeforces?.rank || 'Unrated'
    },
    {
      key: 'gfg',
      title: 'GeeksforGeeks',
      field: 'gfg_username',
      placeholder: 'e.g. sandeep_jain',
      whereHint: 'Designation / Name',
      instruction: 'Paste the code into Profile → Edit → Designation (or Name)',
      icon: BookOpen,
      iconColor: 'text-emerald-600',
      verified: platforms?.gfg?.verified,
      stat1: `${platforms?.gfg?.solvedCount ?? 0} Solved`,
      stat2: `Score: ${platforms?.gfg?.score ?? 0}`
    },
    {
      key: 'github',
      title: 'GitHub',
      field: 'github_username',
      placeholder: 'e.g. torvalds',
      whereHint: 'Profile Bio',
      instruction: 'Paste the code into Profile → Edit Profile → Bio',
      icon: Github,
      iconColor: 'text-slate-800',
      verified: platforms?.github?.verified,
      stat1: `${platforms?.github?.repos ?? 0} Repos`,
      stat2: `Stars: ${platforms?.github?.stars ?? 0}`
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-10 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Verify & Sync Profiles</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Verify ownership by adding your unique code to your profile description, just like Codify.
          </p>
        </div>
        <button
          onClick={handleVerifyAll}
          disabled={syncingKey !== null}
          className="btn btn-primary text-xs px-4 py-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncingKey === 'all' ? 'animate-spin' : ''}`} />
          <span>{syncingKey === 'all' ? 'Checking All...' : 'Verify & Sync All'}</span>
        </button>
      </div>

      {/* Codify-style Verification Code Banner */}
      <div className="glass-panel p-5 bg-blue-50/50 border-blue-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Your Verification Code</span>
            </div>
            <p className="text-xs text-slate-600">
              1. Copy this code &nbsp;•&nbsp; 2. Add it to your platform&apos;s bio/description &nbsp;•&nbsp; 3. Click <strong>Verify</strong>. You can remove it after verification.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <code className="px-3 py-1.5 rounded-lg bg-white border border-blue-200 text-sm font-bold tracking-wider text-blue-700 select-all">
              {verificationCode}
            </code>
            <button
              type="button"
              onClick={copyCode}
              className="btn btn-secondary text-xs px-3 py-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          const isBusy = syncingKey === c.key || syncingKey === 'all';
          return (
            <div key={c.key} className="glass-panel p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${c.iconColor}`} />
                  <span className="text-sm font-bold text-slate-900">{c.title}</span>
                </div>
                {renderBadge(c.key, c.verified)}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  className="form-input text-xs"
                  placeholder={c.placeholder}
                  value={handles[c.field]}
                  onChange={(e) => setHandles({ ...handles, [c.field]: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => verifyPlatform(c.key, c.whereHint)}
                  disabled={isBusy}
                  className="btn btn-secondary text-xs whitespace-nowrap px-3"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                  <span>{isBusy ? 'Checking...' : c.verified ? 'Sync' : 'Verify'}</span>
                </button>
              </div>

              {!c.verified && (
                <p className="text-[11px] text-slate-500">
                  {c.instruction}
                </p>
              )}

              {c.verified ? (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{c.stat1}</span>
                  <span className="text-xs font-medium text-slate-600">{c.stat2}</span>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-400 text-center">
                  Add code <span className="font-semibold text-slate-600">{verificationCode}</span> to verify &amp; unlock stats
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
