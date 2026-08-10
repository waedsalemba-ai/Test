import React from 'react';
import { Target, Scan, PlatformMetrics, Bug } from '../types';
import { getTargetTypeIcon, getEngineBadge } from './CommonIcons';
import {
  Layers,
  Bug as BugIcon,
  GitPullRequest,
  Clock,
  Flame,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Play,
  Cpu,
  Zap,
  Globe,
  Smartphone,
  FolderArchive,
  Box,
  Monitor,
  Check,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

interface DashboardViewProps {
  metrics: PlatformMetrics;
  currentTarget: Target;
  scans: Scan[];
  bugs: Bug[];
  onOpenNewScanModal: () => void;
  onOpenNewTargetModal: () => void;
  onSelectBug: (bugId: string) => void;
}

export function DashboardView({
  metrics,
  currentTarget,
  scans,
  bugs,
  onOpenNewScanModal,
  onOpenNewTargetModal,
  onSelectBug,
}: DashboardViewProps) {
  const targetScans = scans.filter((s) => s.targetId === currentTarget?.id);
  const activeScan = targetScans.find((s) => s.status === 'running') || targetScans[0] || scans.find((s) => s.status === 'running') || scans[0];
  const targetBugs = bugs.filter((b) => !b.targetId || b.targetId === currentTarget?.id);

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-[#161922] border border-slate-800 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
            <span>Total Scans</span>
            <Layers className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{metrics.totalScans}</div>
          <p className="text-[10px] text-emerald-400 mt-1 flex items-center gap-0.5">
            ↑ +18% this month
          </p>
        </div>

        <div className="bg-[#161922] border border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
            <span>Discovered Bugs</span>
            <BugIcon className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-rose-400 font-mono">{metrics.totalBugsDiscovered}</div>
          <p className="text-[10px] text-rose-300 mt-1">Cross-layer findings</p>
        </div>

        <div className="bg-[#161922] border border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
            <span>Correlations</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-300 font-mono">{metrics.correlatedInsightsCount}</div>
          <p className="text-[10px] text-amber-400 mt-1">Linked across layers</p>
        </div>

        <div className="bg-[#161922] border border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
            <span>Auto Fix PRs</span>
            <GitPullRequest className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">{metrics.prsGenerated}</div>
          <p className="text-[10px] text-emerald-300 mt-1">92% merge success</p>
        </div>

        <div className="bg-[#161922] border border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
            <span>CI Time Saved</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-300 font-mono">{metrics.avgCiTimeSavedPercent}%</div>
          <p className="text-[10px] text-cyan-400 mt-1">Predictive test selection</p>
        </div>

        <div className="bg-[#161922] border border-slate-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-1">
            <span>Test Debt Index</span>
            <Flame className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-2xl font-bold text-orange-300 font-mono">{metrics.overallTestDebtIndex}</div>
          <p className="text-[10px] text-orange-400 mt-1">Healthy range (&lt;40)</p>
        </div>
      </div>

      {/* Target Stack & Auto-Discovery Profile */}
      <div className="bg-[#161922] border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
              {getTargetTypeIcon(currentTarget?.type || 'url')}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">{currentTarget?.name || 'Target Application'}</h2>
                <span className="px-2 py-0.5 rounded text-[11px] font-mono uppercase bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {currentTarget?.type || 'URL'}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-xs text-slate-400 font-mono mt-0.5 flex items-center gap-2">
                  {currentTarget?.type === 'url' && currentTarget?.url ? (
                    <a
                      href={currentTarget.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 hover:text-cyan-300 underline flex items-center gap-1 transition"
                    >
                      <span>{currentTarget.url}</span>
                      <ExternalLink className="w-3 h-3 inline" />
                    </a>
                  ) : (
                    <span>{currentTarget?.url || currentTarget?.storagePath || 'N/A'}</span>
                  )}
                  {currentTarget?.url === 'http://localhost:3000' && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                      Live Applet Target
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenNewScanModal}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition flex items-center gap-1.5 shadow-lg shadow-blue-900/30"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Launch Target Scan
            </button>
          </div>
        </div>

        {/* Tech Stack Auto-Detection Matrix */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            2.3 Tech Stack Auto-Detection & Target Profile
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <span className="text-[10px] text-slate-400 font-medium uppercase">Frontend</span>
              <div className="text-xs font-semibold text-slate-200 mt-1 space-y-0.5">
                {currentTarget?.techStack?.frontend?.length ? (
                  currentTarget.techStack.frontend.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                      {item}
                    </div>
                  ))
                ) : (
                  <span className="text-slate-500 italic">None detected</span>
                )}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <span className="text-[10px] text-slate-400 font-medium uppercase">Backend</span>
              <div className="text-xs font-semibold text-slate-200 mt-1 space-y-0.5">
                {currentTarget?.techStack?.backend?.length ? (
                  currentTarget.techStack.backend.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                      {item}
                    </div>
                  ))
                ) : (
                  <span className="text-slate-500 italic">None detected</span>
                )}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <span className="text-[10px] text-slate-400 font-medium uppercase">Database</span>
              <div className="text-xs font-semibold text-slate-200 mt-1 space-y-0.5">
                {currentTarget?.techStack?.database?.length ? (
                  currentTarget.techStack.database.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      {item}
                    </div>
                  ))
                ) : (
                  <span className="text-slate-500 italic">None detected</span>
                )}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <span className="text-[10px] text-slate-400 font-medium uppercase">Infrastructure</span>
              <div className="text-xs font-semibold text-slate-200 mt-1 space-y-0.5">
                {currentTarget?.techStack?.infrastructure?.length ? (
                  currentTarget.techStack.infrastructure.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                      {item}
                    </div>
                  ))
                ) : (
                  <span className="text-slate-500 italic">None detected</span>
                )}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <span className="text-[10px] text-slate-400 font-medium uppercase">Mobile</span>
              <div className="text-xs font-semibold text-slate-200 mt-1 space-y-0.5">
                {currentTarget?.techStack?.mobile?.length ? (
                  currentTarget.techStack.mobile.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                      {item}
                    </div>
                  ))
                ) : (
                  <span className="text-slate-500 italic">N/A</span>
                )}
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
              <span className="text-[10px] text-slate-400 font-medium uppercase">API Style</span>
              <div className="text-xs font-semibold text-slate-200 mt-1 space-y-0.5">
                {currentTarget?.techStack?.apiStyle?.length ? (
                  currentTarget.techStack.apiStyle.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-pink-400"></span>
                      {item}
                    </div>
                  ))
                ) : (
                  <span className="text-slate-500 italic">None</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Enabled Testing Engines Matrix */}
        <div className="pt-2 border-t border-slate-800/80">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            3.2 Active Testing Engine Matrix (Selected by Orchestrator)
          </h3>
          <div className="flex flex-wrap gap-2">
            {[
              { name: 'Unit Testing', code: 'unit', enabled: true },
              { name: 'Integration', code: 'integration', enabled: true },
              { name: 'E2E Playwright', code: 'e2e', enabled: true },
              { name: 'API Security & Fuzzing', code: 'api', enabled: true },
              { name: 'Performance (k6)', code: 'performance', enabled: true },
              { name: 'OWASP ZAP Security', code: 'security', enabled: true },
              { name: 'Visual AI Diff', code: 'visual_regression', enabled: true },
              { name: 'Accessibility (Axe)', code: 'accessibility', enabled: true },
              { name: 'Static Analysis (Semgrep)', code: 'static_analysis', enabled: true },
              { name: 'Secret Detection (Gitleaks)', code: 'secret_detection', enabled: true },
              { name: 'Chaos Fault Mesh', code: 'chaos', enabled: currentTarget?.type === 'container' },
            ].map((engine) => (
              <span
                key={engine.code}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
                  engine.enabled
                    ? 'bg-indigo-950/40 border-indigo-500/30 text-indigo-200'
                    : 'bg-slate-950 border-slate-800 text-slate-600 line-through'
                }`}
              >
                <Check className={`w-3 h-3 ${engine.enabled ? 'text-emerald-400' : 'text-slate-600'}`} />
                {engine.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Active Scan Progress / Engine Pipeline */}
      {activeScan && (
        <div className="bg-[#161922] border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
              <h2 className="text-base font-bold text-white">Active Multi-Engine Pipeline Run</h2>
              <span className="font-mono text-xs text-slate-400">ID: {activeScan.id}</span>
            </div>

            <div className="text-xs font-mono font-semibold text-blue-400">
              Progress: {activeScan.progress}%
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-600 via-cyan-400 to-emerald-400 h-2.5 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(37,99,235,0.5)]"
              style={{ width: `${activeScan.progress}%` }}
            ></div>
          </div>

          {/* Engine Progress List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {activeScan.engineResults.map((eng) => {
              let statusColor = 'text-slate-500';
              if (eng.status === 'completed') statusColor = 'text-emerald-400';
              else if (eng.status === 'running') statusColor = 'text-cyan-400 animate-pulse';
              else if (eng.status === 'target_unreachable') statusColor = 'text-amber-400';
              else if (eng.status === 'failed' || eng.status === 'execution_error') statusColor = 'text-rose-400';
              else if (eng.status === 'not_executed' || eng.status === 'engine_unavailable') statusColor = 'text-slate-400';

              return (
                <div
                  key={eng.id}
                  className="bg-slate-950 border border-slate-800/80 rounded-lg p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                      {getEngineBadge(eng.engineName)}
                    </div>
                    <span className={`text-[10px] font-mono uppercase font-bold ${statusColor}`}>
                      {eng.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">{eng.progressMessage}</p>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                    <span>Duration: {eng.durationSeconds}s</span>
                    <span className="text-rose-400 font-semibold">{eng.findingsCount} Findings</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Discovered Bugs Preview Section */}
      <div className="bg-[#161922] border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <BugIcon className="w-5 h-5 text-rose-400" />
            <h2 className="text-base font-bold text-white">Discovered Findings</h2>
            <span className="px-2 py-0.5 rounded text-xs bg-rose-500/20 text-rose-300 font-bold">
              {targetBugs.length} Total
            </span>
          </div>
        </div>

        {targetBugs.length === 0 ? (
          <div className="p-8 border border-dashed border-slate-800 rounded-xl text-center space-y-2">
            <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto opacity-80" />
            <h3 className="text-sm font-bold text-slate-200">No Defects Found / Clean Target Execution</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              No vulnerabilities or test failures detected for the selected target snapshot. Run a scan to execute multi-engine tests.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {targetBugs.slice(0, 5).map((bug) => (
              <div
                key={bug.id}
                onClick={() => onSelectBug(bug.id)}
                className="bg-slate-950 border border-slate-800/80 hover:border-slate-700 rounded-xl p-4 transition cursor-pointer group flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-400 font-bold">{bug.bugId}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        bug.severity === 'critical'
                          ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                          : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {bug.severity}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      Confidence: {(bug.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white group-hover:text-cyan-400 transition">
                    {bug.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-1">{bug.description}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-800 text-slate-300 group-hover:bg-cyan-500 group-hover:text-slate-950 transition">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
