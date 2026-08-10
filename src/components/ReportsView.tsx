import React, { useState } from 'react';
import { Bug, BugSeverity } from '../types';
import { 
  FileText, ShieldAlert, Bug as BugIcon, 
  Download, Activity, Zap, Server, Copy
} from 'lucide-react';

interface ReportsViewProps {
  bugs: Bug[];
}

export function ReportsView({ bugs }: ReportsViewProps) {
  const [copied, setCopied] = useState(false);

  const severityOrder: Record<BugSeverity, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
    info: 4,
  };

  const sortedBugs = [...bugs].sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  const severityColors = {
    critical: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
    high: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
    low: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
    info: 'text-slate-400 bg-slate-500/10 border-slate-500/30',
  };

  const handleCopyReport = () => {
    let text = 'Final Testing Report\n====================\n\n';
    
    text += 'Summary:\n';
    ['critical', 'high', 'medium', 'low'].forEach(sev => {
      const count = bugs.filter(b => b.severity === sev).length;
      text += `- ${sev.toUpperCase()}: ${count}\n`;
    });
    
    text += '\nFindings:\n--------------------\n';
    
    sortedBugs.forEach((bug, index) => {
      text += `\n${index + 1}. [${bug.severity.toUpperCase()}] ${bug.title}\n`;
      text += `ID: ${bug.bugId}\n`;
      text += `Category: ${bug.category} | Engine: ${bug.discoveredBy.engine}\n`;
      text += `Description: ${bug.description}\n`;
      if (bug.location) {
        text += `Location: ${bug.location.file || ''} ${bug.location.endpoint || ''} ${bug.location.line || ''}\n`;
      }
      if (bug.reproduction?.steps) {
        text += `Steps to reproduce:\n${bug.reproduction.steps.join('\n')}\n`;
      }
    });

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-400" />
            Final Testing Report
          </h1>
          <p className="text-slate-400 text-sm">
            Comprehensive breakdown of discovered vulnerabilities and functional defects, ordered by severity and potential impact.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition border border-slate-700"
            onClick={handleCopyReport}
          >
            <Copy className="w-4 h-4" />
            {copied ? 'Copied!' : 'Copy Report'}
          </button>
          <button 
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
            onClick={() => window.print()}
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['critical', 'high', 'medium', 'low'].map((sev) => {
          const count = bugs.filter(b => b.severity === sev).length;
          return (
            <div key={sev} className="bg-[#111318] border border-slate-800 rounded-xl p-4 flex flex-col justify-center items-center gap-2">
              <span className={`px-3 py-1 text-xs font-bold uppercase rounded-full border ${severityColors[sev as BugSeverity]}`}>
                {sev}
              </span>
              <span className="text-3xl font-black text-white">{count}</span>
            </div>
          )
        })}
      </div>

      <div className="space-y-8">
        {sortedBugs.map((bug) => (
          <div key={bug.id} className="bg-[#161922] border border-slate-800 rounded-xl overflow-hidden shadow-lg">
            {/* Header */}
            <div className="bg-slate-900 border-b border-slate-800 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-400">{bug.bugId}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${severityColors[bug.severity]}`}>
                    {bug.severity} Severity
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-mono">
                    CVSS/Conf: {(bug.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-100">{bug.title}</h3>
                <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                  <Server className="w-3.5 h-3.5" />
                  {bug.category} | Discovered by {bug.discoveredBy.engine}
                </div>
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Finding Details */}
              <div className="lg:col-span-2 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-300 mb-2 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-400" />
                    Finding Details
                  </h4>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {bug.description}
                  </p>
                </div>

                {bug.location && (
                  <div className="bg-slate-950 rounded-lg p-3 border border-slate-800/80 font-mono text-xs text-slate-400">
                    {bug.location.file && <div>File: <span className="text-blue-300">{bug.location.file}</span></div>}
                    {bug.location.endpoint && <div>Endpoint: <span className="text-emerald-300">{bug.location.endpoint}</span></div>}
                    {bug.location.line && <div>Line: <span className="text-yellow-300">{bug.location.line}</span></div>}
                  </div>
                )}
                
                {/* Reproduction */}
                <div>
                  <h4 className="text-sm font-bold text-slate-300 mb-2 flex items-center gap-2">
                    <BugIcon className="w-4 h-4 text-rose-400" />
                    Steps to Reproduce
                  </h4>
                  <ol className="list-decimal list-inside text-xs text-slate-400 space-y-1 bg-slate-950 p-3 rounded-lg border border-slate-800/80 font-mono">
                    {bug.reproduction?.steps?.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Impact and Exploitability */}
              <div className="space-y-4">
                <div className="bg-rose-950/20 border border-rose-900/50 rounded-xl p-4">
                  <h4 className="text-sm font-bold text-rose-200 mb-2 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                    Potential Impact
                  </h4>
                  <p className="text-xs text-rose-300/80 leading-relaxed">
                    {bug.exploitability?.impact || 'This vulnerability could lead to unauthorized data access, system instability, or compromise of business logic depending on the context of execution.'}
                  </p>
                  
                  {bug.exploitability && (
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Complexity:</span>
                        <span className="font-mono text-slate-200 uppercase">{bug.exploitability.complexity}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Auth Required:</span>
                        <span className="font-mono text-slate-200">{bug.exploitability.authRequired ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-indigo-950/20 border border-indigo-900/50 rounded-xl p-4">
                  <h4 className="text-sm font-bold text-indigo-200 mb-2 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-indigo-400" />
                    Affected Layers
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(new Set(bug.affectedLayers || [])).map((layer, idx) => (
                      <span key={`${layer}-${idx}`} className="px-2 py-1 bg-indigo-900/40 text-indigo-300 border border-indigo-800/60 rounded text-[10px] font-mono uppercase">
                        {layer}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
        {sortedBugs.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            No bugs or findings available.
          </div>
        )}
      </div>
    </div>
  );
}
