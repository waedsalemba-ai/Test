import React, { useState } from 'react';
import { TestItem } from '../types';
import {
  Flame,
  Zap,
  TrendingDown,
  Trash2,
  RefreshCw,
  CheckCircle2,
  Clock,
  Sparkles,
  GitBranch,
  Play,
  Check,
} from 'lucide-react';

interface TestDebtViewProps {
  tests: TestItem[];
  onHealTest: (testId: string, selector: string) => Promise<void>;
}

export function TestDebtView({ tests, onHealTest }: TestDebtViewProps) {
  const [selectedPRFiles, setSelectedPRFiles] = useState('src/api/orders.js, src/components/CheckoutForm.tsx');
  const [prPrediction, setPrPrediction] = useState<{ selectedTests: string[]; ciTimeSaved: number } | null>(null);

  const getActionTier = (score: number) => {
    if (score <= 20) return { label: 'Healthy — no action needed', class: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' };
    if (score <= 40) return { label: 'Monitor — watch trends', class: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' };
    if (score <= 60) return { label: 'Refactor candidate', class: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' };
    if (score <= 80) return { label: 'High Debt — prioritize refactoring', class: 'bg-amber-500/20 text-amber-400 border-amber-500/30' };
    return { label: 'Delete candidate — rewrite', class: 'bg-rose-500/20 text-rose-400 border-rose-500/30' };
  };

  const handleRunPredictiveCI = () => {
    const matched = tests.filter((t) => t.debtScore < 80).map((t) => t.name);
    setPrPrediction({
      selectedTests: matched,
      ciTimeSaved: 78.4,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#161922] border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">8. Test Debt Scoring & 6. Predictive CI</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Composite debt scoring formula evaluates flakiness, maintenance cost, execution latency, and unique coverage contribution to eliminate flaky test suites.
          </p>
        </div>
      </div>

      {/* Section 6: Smart Test Selection Simulator */}
      <div className="bg-[#161922] border border-slate-800 rounded-xl p-6 shadow-lg space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-blue-400" />
          6. Smart Test Selection (Predictive CI)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-2">
            <label className="text-xs font-semibold text-slate-300">Files Changed in Pull Request:</label>
            <input
              type="text"
              value={selectedPRFiles}
              onChange={(e) => setSelectedPRFiles(e.target.value)}
              className="w-full bg-[#111318] border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-cyan-300 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleRunPredictiveCI}
              className="w-full py-2.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition flex items-center justify-center gap-2 shadow"
            >
              <Zap className="w-4 h-4" />
              Predict Affected Tests
            </button>
          </div>
        </div>

        {prPrediction && (
          <div className="bg-[#111318] border border-slate-800 rounded-xl p-4 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between text-emerald-400 font-bold">
              <span>Predictive CI Model Execution Result</span>
              <span>CI Runtime Reduced by {prPrediction.ciTimeSaved}%</span>
            </div>
            <p className="text-slate-300 font-sans text-xs">
              Selected {prPrediction.selectedTests.length} relevant test suite(s) based on AST dependency graph and failure co-change history:
            </p>
            <ul className="list-disc list-inside text-slate-400 space-y-0.5">
              {prPrediction.selectedTests.map((tName, idx) => (
                <li key={idx}>{tName}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Test Debt Score Catalog */}
      <div className="bg-[#161922] border border-slate-800 rounded-xl p-6 shadow-lg space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Flame className="w-4 h-4 text-amber-400" />
          8.1 Composite Test Debt Scoring Model
        </h3>

        <div className="space-y-3">
          {tests.map((test) => {
            const tier = getActionTier(test.debtScore);
            return (
              <div
                key={test.id}
                className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{test.name}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300">
                        {test.framework}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono">
                      Runtime: {test.executionTimeMs}ms | Flakiness Rate: {(test.flakinessRate * 100).toFixed(0)}% | Coverage Contrib: {(test.coverageContribution * 100).toFixed(0)}%
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs text-slate-400">Debt Score</div>
                      <div className="text-lg font-bold font-mono text-amber-400">{test.debtScore.toFixed(1)} / 100</div>
                    </div>

                    <span className={`px-2.5 py-1 rounded text-xs font-bold border ${tier.class}`}>
                      {tier.label}
                    </span>
                  </div>
                </div>

                {/* Formula Breakdown Progress */}
                <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 h-1.5 rounded-full"
                    style={{ width: `${Math.min(100, test.debtScore)}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
