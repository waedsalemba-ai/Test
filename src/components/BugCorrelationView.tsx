import React, { useState } from 'react';
import { Bug, BugSeverity } from '../types';
import { getEngineBadge } from './CommonIcons';
import {
  Bug as BugIcon,
  ShieldAlert,
  Zap,
  GitPullRequest,
  CheckCircle2,
  Terminal,
  Copy,
  Check,
  ExternalLink,
  Code,
  FileCode,
  AlertTriangle,
  Play,
  Sparkles,
  Search,
  Filter,
} from 'lucide-react';

interface BugCorrelationViewProps {
  bugs: Bug[];
  selectedBugId?: string;
  onRemediateBug: (bugId: string) => void;
}

export function BugCorrelationView({
  bugs,
  selectedBugId,
  onRemediateBug,
}: BugCorrelationViewProps) {
  const [activeBugId, setActiveBugId] = useState<string>(selectedBugId || bugs[0]?.id || '');
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedPatch, setCopiedPatch] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const currentBug = bugs.find((b) => b.id === activeBugId || b.bugId === activeBugId) || bugs[0];

  const filteredBugs = bugs.filter((bug) => {
    const matchesSeverity = filterSeverity === 'all' || bug.severity === filterSeverity;
    const matchesSearch =
      bug.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bug.bugId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bug.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  const handleCopyCurl = () => {
    if (currentBug?.reproduction.curlCommand) {
      navigator.clipboard.writeText(currentBug.reproduction.curlCommand);
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 2000);
    }
  };

  const handleCopyPatch = () => {
    if (currentBug?.suggestedFix?.patch) {
      navigator.clipboard.writeText(currentBug.suggestedFix.patch);
      setCopiedPatch(true);
      setTimeout(() => setCopiedPatch(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="bg-[#161922] border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">5. Cross-Test Correlation Engine</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Omnitest links findings across security fuzzing, AST static analysis, E2E vision, and API contracts into unified root-cause intelligence.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter bugs by ID, keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#111318] border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 w-48"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#111318] border border-slate-800 rounded-lg p-1 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400 ml-1" />
            {['all', 'critical', 'high', 'medium'].map((sev) => (
              <button
                key={sev}
                onClick={() => setFilterSeverity(sev)}
                className={`px-2 py-0.5 rounded uppercase text-[10px] font-bold ${
                  filterSeverity === sev
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Two-Column View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Bug List */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            Unified Bug Catalog ({filteredBugs.length})
          </h3>

          <div className="space-y-2 max-h-[720px] overflow-y-auto pr-1">
            {filteredBugs.map((bug) => {
              const isSelected = bug.id === currentBug?.id;
              return (
                <div
                  key={bug.id}
                  onClick={() => setActiveBugId(bug.id)}
                  className={`p-3.5 rounded-xl border transition cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-[#111318] border-blue-500 shadow-lg shadow-blue-500/10'
                      : 'bg-[#161922] border-slate-800 hover:border-slate-700 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-300">{bug.bugId}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        bug.severity === 'critical'
                          ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                          : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {bug.severity}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white line-clamp-1">{bug.title}</h4>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>Engine: {bug.discoveredBy.engine}</span>
                    <span className="text-cyan-400 font-semibold">
                      {(bug.confidence * 100).toFixed(0)}% Confidence
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Unified Bug Specification Detail */}
        {currentBug && (
          <div className="lg:col-span-8 bg-[#161922] border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
            {/* Header / Meta */}
            <div className="border-b border-slate-800 pb-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-blue-400 bg-blue-950/40 px-2.5 py-1 rounded border border-blue-800/50">
                    {currentBug.bugId}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded text-xs font-bold uppercase border ${
                      currentBug.severity === 'critical'
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                    }`}
                  >
                    {currentBug.severity}
                  </span>
                  <span className="text-xs text-cyan-400 font-mono bg-cyan-950/50 px-2 py-0.5 rounded border border-cyan-800/40">
                    Confidence: {(currentBug.confidence * 100).toFixed(0)}%
                  </span>
                </div>

                {/* Auto Remediate PR Button */}
                <button
                  onClick={() => onRemediateBug(currentBug.id)}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition flex items-center gap-2 shadow-lg shadow-blue-900/30 active:scale-95"
                >
                  <Sparkles className="w-4 h-4" />
                  {currentBug.suggestedFix?.prUrl ? 'PR Generated (Re-run)' : 'Auto-Generate Fix PR'}
                </button>
              </div>

              <h2 className="text-lg font-bold text-white">{currentBug.title}</h2>
              <p className="text-xs text-slate-300 leading-relaxed">{currentBug.description}</p>
            </div>

            {/* Affected Layers & Cross-Test Correlations */}
            <div className="space-y-3 bg-slate-950/80 border border-slate-800 rounded-xl p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                5.2 Correlated Finding Links Across Testing Layers
              </h3>

              <div className="space-y-2">
                {currentBug.correlatedFindings.map((corr, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs"
                  >
                    <div className="flex items-center gap-2">
                      {getEngineBadge(corr.engine)}
                      <span className="font-mono text-slate-400">{corr.location}</span>
                    </div>
                    <span className="text-slate-200 font-medium">{corr.finding}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Location & Exploitability */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <FileCode className="w-4 h-4 text-cyan-400" />
                  Source Code Location
                </span>
                <div className="font-mono text-xs text-white bg-slate-900 p-2.5 rounded border border-slate-800">
                  {currentBug.location?.file || 'N/A'}:{currentBug.location?.line || 'N/A'}
                  {currentBug.location?.endpoint && (
                    <div className="text-slate-400 text-[11px] mt-1">
                      Endpoint: {currentBug.location.endpoint}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                  Exploitability Profile
                </span>
                <div className="text-xs text-slate-300 space-y-1">
                  <div>
                    Auth Required:{' '}
                    <span className="font-semibold text-white">
                      {currentBug.exploitability?.authRequired ? 'Yes' : 'No (Unauthenticated)'}
                    </span>
                  </div>
                  <div>
                    Complexity:{' '}
                    <span className="font-semibold uppercase text-amber-300">
                      {currentBug.exploitability?.complexity}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{currentBug.exploitability?.impact}</p>
                </div>
              </div>
            </div>

            {/* Reproduction Steps & cURL */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-indigo-400" />
                Reproduction Steps & cURL Command
              </h3>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1 font-mono">
                  {currentBug.reproduction.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>

                {currentBug.reproduction.curlCommand && (
                  <div className="relative font-mono text-xs bg-slate-900 text-emerald-300 p-3 rounded-lg border border-slate-800 overflow-x-auto">
                    <button
                      onClick={handleCopyCurl}
                      className="absolute right-2 top-2 p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 transition"
                      title="Copy cURL"
                    >
                      {copiedCurl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <pre className="pr-10 whitespace-pre-wrap">{currentBug.reproduction.curlCommand}</pre>
                  </div>
                )}
              </div>
            </div>

            {/* Suggested Fix Patch Diff */}
            {currentBug.suggestedFix && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                    <Code className="w-4 h-4" />
                    AI Auto-Remediation Unified Git Diff
                  </h3>

                  {currentBug.suggestedFix.prUrl && (
                    <a
                      href={currentBug.suggestedFix.prUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-cyan-400 hover:text-cyan-300 underline flex items-center gap-1"
                    >
                      View GitHub PR #{currentBug.suggestedFix.prUrl.split('/').pop()}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                  <p className="text-xs text-slate-300">{currentBug.suggestedFix.explanation}</p>

                  <div className="relative font-mono text-xs bg-slate-900 text-slate-200 p-3 rounded-lg border border-slate-800 overflow-x-auto">
                    <button
                      onClick={handleCopyPatch}
                      className="absolute right-2 top-2 p-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 transition"
                      title="Copy Patch"
                    >
                      {copiedPatch ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <pre className="pr-10 whitespace-pre-wrap text-[11px]">
                      {(currentBug.suggestedFix.patch || '').split('\n').map((line, idx) => (
                        <span
                          key={idx}
                          className={`block ${
                            line.startsWith('+')
                              ? 'text-emerald-400 bg-emerald-950/40 px-1'
                              : line.startsWith('-')
                              ? 'text-rose-400 bg-rose-950/40 px-1'
                              : 'text-slate-400'
                          }`}
                        >
                          {line}
                        </span>
                      ))}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
