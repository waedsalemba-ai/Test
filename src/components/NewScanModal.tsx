import React, { useState } from 'react';
import { Target, EngineName } from '../types';
import { Play, X, Cpu, Sparkles } from 'lucide-react';

interface NewScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  targets: Target[];
  selectedTargetId: string;
  onStartScan: (scanParams: {
    targetId: string;
    engines: EngineName[];
    explorationDepth: 'shallow' | 'standard' | 'deep';
    autoRemediate: boolean;
    generateTests: boolean;
  }) => void;
}

export function NewScanModal({
  isOpen,
  onClose,
  targets,
  selectedTargetId,
  onStartScan,
}: NewScanModalProps) {
  const [targetId, setTargetId] = useState(selectedTargetId || targets[0]?.id || '');

  React.useEffect(() => {
    if (selectedTargetId) {
      setTargetId(selectedTargetId);
    } else if (targets.length > 0) {
      setTargetId(targets[0].id);
    }
  }, [selectedTargetId, targets, isOpen]);
  const [explorationDepth, setExplorationDepth] = useState<'shallow' | 'standard' | 'deep'>('standard');
  const [autoRemediate, setAutoRemediate] = useState(true);
  const [generateTests, setGenerateTests] = useState(true);

  const availableEngines: { name: string; code: EngineName }[] = [
    { name: 'Unit Testing', code: 'unit' },
    { name: 'Integration Testing', code: 'integration' },
    { name: 'E2E Playwright', code: 'e2e' },
    { name: 'API Fuzzing & Security', code: 'api' },
    { name: 'Performance Load (k6)', code: 'performance' },
    { name: 'OWASP ZAP Security Scanner', code: 'security' },
    { name: 'Visual AI Diff', code: 'visual_regression' },
    { name: 'Accessibility (Axe)', code: 'accessibility' },
    { name: 'Static Analysis (Semgrep)', code: 'static_analysis' },
    { name: 'Secret Detection (Gitleaks)', code: 'secret_detection' },
    { name: 'Chaos Fault Mesh', code: 'chaos' },
  ];

  const [selectedEngines, setSelectedEngines] = useState<EngineName[]>([
    'e2e',
    'api',
    'security',
    'static_analysis',
    'secret_detection',
    'performance',
  ]);

  if (!isOpen) return null;

  const toggleEngine = (code: EngineName) => {
    if (selectedEngines.includes(code)) {
      setSelectedEngines(selectedEngines.filter((c) => c !== code));
    } else {
      setSelectedEngines([...selectedEngines, code]);
    }
  };

  const handleStart = () => {
    onStartScan({
      targetId,
      engines: selectedEngines,
      explorationDepth,
      autoRemediate,
      generateTests,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#161922] border border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Play className="w-5 h-5 text-blue-400 fill-current" />
            <h2 className="text-base font-bold text-white">Configure Multi-Layer Scan Run</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-300 block mb-1">Target Application:</label>
            <select
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="w-full bg-[#111318] border border-slate-800 rounded-lg p-2.5 text-white"
            >
              {targets.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.type ? t.type.toUpperCase() : ''})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">Testing Engines Pipeline:</label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {availableEngines.map((eng) => {
                const isChecked = selectedEngines.includes(eng.code);
                return (
                  <button
                    key={eng.code}
                    type="button"
                    onClick={() => toggleEngine(eng.code)}
                    className={`p-2 rounded-lg border text-left flex items-center justify-between transition ${
                      isChecked
                        ? 'bg-blue-950/40 border-blue-500 text-blue-200'
                        : 'bg-[#111318] border-slate-800 text-slate-400'
                    }`}
                  >
                    <span>{eng.name}</span>
                    <span className={`w-2.5 h-2.5 rounded-full ${isChecked ? 'bg-blue-500' : 'bg-slate-700'}`}></span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Exploration Depth:</label>
              <select
                value={explorationDepth}
                onChange={(e) => setExplorationDepth(e.target.value as 'shallow' | 'standard' | 'deep')}
                className="w-full bg-[#111318] border border-slate-800 rounded-lg p-2 text-white"
              >
                <option value="shallow">Shallow (Fast smoke test)</option>
                <option value="standard">Standard (Full functional coverage)</option>
                <option value="deep">Deep (Deep vision & edge case fuzzing)</option>
              </select>
            </div>

            <div className="space-y-2 pt-5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRemediate}
                  onChange={(e) => setAutoRemediate(e.target.checked)}
                  className="rounded bg-[#111318] border-slate-800 text-blue-600 focus:ring-0"
                />
                <span className="text-slate-200">Auto-Remediate PRs</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={generateTests}
                  onChange={(e) => setGenerateTests(e.target.checked)}
                  className="rounded bg-[#111318] border-slate-800 text-blue-600 focus:ring-0"
                />
                <span className="text-slate-200">Auto-Generate Tests</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:bg-slate-800">
            Cancel
          </button>
          <button
            onClick={handleStart}
            className="px-5 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/30 flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Launch Multi-Engine Scan
          </button>
        </div>
      </div>
    </div>
  );
}
