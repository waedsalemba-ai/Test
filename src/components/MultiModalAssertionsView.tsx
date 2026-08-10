import React, { useState } from 'react';
import { MultiModalAssertion } from '../types';
import {
  SlidersHorizontal,
  CheckCircle2,
  XCircle,
  Eye,
  Terminal,
  Check,
  AlertOctagon,
  Sparkles,
  Layers,
  Code,
  Globe,
  Sliders,
} from 'lucide-react';

interface MultiModalAssertionsViewProps {
  assertions: MultiModalAssertion[];
}

export function MultiModalAssertionsView({ assertions }: MultiModalAssertionsViewProps) {
  const [activeAssertionId, setActiveAssertionId] = useState<string>(assertions[0]?.id || '');

  const current = assertions.find((a) => a.id === activeAssertionId) || assertions[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#161922] border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-bold text-white">7. Multi-Modal Assertion Framework</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Tests pass only when all 5 modalities (DOM presence, Visual pixel rendering, API status, Console logs, and Accessibility contrast) agree simultaneously.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Assertion Selector */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            Assertion Specs ({assertions.length})
          </h3>

          <div className="space-y-2">
            {assertions.map((item) => {
              const isSelected = item.id === current?.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setActiveAssertionId(item.id)}
                  className={`p-3.5 rounded-xl border transition cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-[#111318] border-blue-500 shadow-lg shadow-blue-500/10'
                      : 'bg-[#161922] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-white">{item.name}</h4>
                    {item.overallPassed ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> PASSED
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> FAILED
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-400 font-mono">Selector: {item.dom.selector}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: 5 Modalities Breakdown */}
        {current && (
          <div className="lg:col-span-8 bg-[#161922] border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
            <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">{current.name}</h2>
                <span className="text-xs text-slate-400 font-mono">ID: {current.id}</span>
              </div>

              {current.overallPassed ? (
                <span className="px-3 py-1 rounded-lg text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  5/5 Modalities Verified
                </span>
              ) : (
                <span className="px-3 py-1 rounded-lg text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  Modality Disagreement Detected
                </span>
              )}
            </div>

            {/* 5 Modalities Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 1. DOM Modality */}
              <div
                className={`p-4 rounded-xl border space-y-2 ${
                  current.dom.passed !== false
                    ? 'bg-slate-950 border-slate-800'
                    : 'bg-rose-950/20 border-rose-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Code className="w-4 h-4 text-cyan-400" />
                    1. DOM Modality
                  </span>
                  {current.dom.passed !== false ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  )}
                </div>
                <div className="text-xs font-mono text-slate-400 space-y-1">
                  <div>Selector: <span className="text-white">{current.dom.selector}</span></div>
                  <div>Visible: <span className="text-emerald-400">true</span></div>
                  <div>Expected Text: <span className="text-white">{current.dom.text}</span></div>
                </div>
              </div>

              {/* 2. Visual Modality */}
              <div
                className={`p-4 rounded-xl border space-y-2 ${
                  current.visual.passed !== false
                    ? 'bg-slate-950 border-slate-800'
                    : 'bg-rose-950/20 border-rose-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-indigo-400" />
                    2. Visual AI Layout Modality
                  </span>
                  {current.visual.passed !== false ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  )}
                </div>
                <div className="text-xs font-mono text-slate-400 space-y-1">
                  <div>Baseline: <span className="text-white">{current.visual.screenshot}</span></div>
                  <div>Allowed Diff: <span className="text-cyan-400">{current.visual.threshold * 100}%</span></div>
                  <div>
                    Actual Diff:{' '}
                    <span className={current.visual.diffPercent && current.visual.diffPercent > current.visual.threshold ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                      {((current.visual.diffPercent || 0) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. API Contract Modality */}
              <div
                className={`p-4 rounded-xl border space-y-2 ${
                  current.api.passed !== false
                    ? 'bg-slate-950 border-slate-800'
                    : 'bg-rose-950/20 border-rose-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-emerald-400" />
                    3. API Contract Modality
                  </span>
                  {current.api.passed !== false ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  )}
                </div>
                <div className="text-xs font-mono text-slate-400 space-y-1">
                  <div>Endpoint: <span className="text-white">{current.api.endpoint}</span></div>
                  <div>Status: <span className="text-emerald-400">{current.api.expectedStatus} OK</span></div>
                </div>
              </div>

              {/* 4. Accessibility Modality */}
              <div
                className={`p-4 rounded-xl border space-y-2 ${
                  current.accessibility.passed !== false
                    ? 'bg-slate-950 border-slate-800'
                    : 'bg-rose-950/20 border-rose-500/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-amber-400" />
                    4. Accessibility Modality
                  </span>
                  {current.accessibility.passed !== false ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  )}
                </div>
                <div className="text-xs font-mono text-slate-400 space-y-1">
                  <div>Required Ratio: <span className="text-white">&gt;= {current.accessibility.minContrastRatio}</span></div>
                  <div>
                    Actual Ratio:{' '}
                    <span className={current.accessibility.actualContrastRatio && current.accessibility.actualContrastRatio < current.accessibility.minContrastRatio ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                      {current.accessibility.actualContrastRatio}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Diagnosis Summary */}
            {current.diagnosis && (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4" />
                  7.3 Failure Diagnosis & Modality Disagreement Analysis
                </span>
                <p className="text-xs text-slate-300 font-mono leading-relaxed">{current.diagnosis}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
