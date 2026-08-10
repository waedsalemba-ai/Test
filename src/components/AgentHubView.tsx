import React, { useState } from 'react';
import { AgentActionLog, TestItem } from '../types';
import {
  Bot,
  Compass,
  Code2,
  Wrench,
  Activity,
  Sparkles,
  Play,
  CheckCircle2,
  Send,
  Eye,
  Zap,
  Terminal,
  RotateCcw,
  ShieldCheck,
  Cpu,
} from 'lucide-react';

interface AgentHubViewProps {
  logs: AgentActionLog[];
  tests: TestItem[];
  onGenerateTest: (prompt: string, framework: string) => Promise<void>;
  onHealTest: (testId: string, brokenSelector: string) => Promise<void>;
  onRunExplorationStep: (goal: string) => Promise<{ nextAction: string; reasoning: string }>;
}

export function AgentHubView({
  logs,
  tests,
  onGenerateTest,
  onHealTest,
  onRunExplorationStep,
}: AgentHubViewProps) {
  const [agentTab, setAgentTab] = useState<'exploration' | 'generation' | 'healing' | 'logs'>('exploration');

  // Exploration Agent State
  const [exploreGoal, setExploreGoal] = useState('Explore checkout process with oversized payloads and invalid tokens');
  const [exploreRoute, setExploreRoute] = useState('/checkout');
  const [exploreResult, setExploreResult] = useState<{ nextAction: string; reasoning: string } | null>(null);
  const [isExploring, setIsExploring] = useState(false);

  // Generation Agent State
  const [genPrompt, setGenPrompt] = useState('Verify that users can apply a DISCOUNT50 coupon and checkout with PayPal');
  const [genFramework, setGenFramework] = useState('playwright');
  const [isGenerating, setIsGenerating] = useState(false);

  // Healing Agent State
  const [selectedTestId, setSelectedTestId] = useState<string>(tests[0]?.id || '');
  const [brokenSelector, setBrokenSelector] = useState('#checkout-nav-link');
  const [isHealing, setIsHealing] = useState(false);
  const [healSuccessMsg, setHealSuccessMsg] = useState('');

  const handleExplore = async () => {
    setIsExploring(true);
    try {
      const res = await onRunExplorationStep(exploreGoal);
      setExploreResult(res);
    } finally {
      setIsExploring(false);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      await onGenerateTest(genPrompt, genFramework);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleHeal = async () => {
    setIsHealing(true);
    setHealSuccessMsg('');
    try {
      await onHealTest(selectedTestId, brokenSelector);
      setHealSuccessMsg(`Successfully evolved selector '${brokenSelector}' into resilient locator!`);
    } finally {
      setIsHealing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#161922] border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-bold text-white">4. AI Agent Layer Command Center</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Coordinated fleet of specialized agents running vision-based app exploration, self-healing test repair, natural language code synthesis, and root-cause analysis.
          </p>
        </div>

        {/* Sub Navigation */}
        <div className="flex items-center gap-1 bg-[#111318] border border-slate-800 rounded-lg p-1 text-xs">
          <button
            onClick={() => setAgentTab('exploration')}
            className={`px-3 py-1.5 rounded-md font-medium transition flex items-center gap-1.5 ${
              agentTab === 'exploration' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            4.2 Exploration Agent
          </button>
          <button
            onClick={() => setAgentTab('generation')}
            className={`px-3 py-1.5 rounded-md font-medium transition flex items-center gap-1.5 ${
              agentTab === 'generation' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            4.3 Test Generator
          </button>
          <button
            onClick={() => setAgentTab('healing')}
            className={`px-3 py-1.5 rounded-md font-medium transition flex items-center gap-1.5 ${
              agentTab === 'healing' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            4.4 Healing Agent
          </button>
          <button
            onClick={() => setAgentTab('logs')}
            className={`px-3 py-1.5 rounded-md font-medium transition flex items-center gap-1.5 ${
              agentTab === 'logs' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Agent Stream Logs
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {agentTab === 'exploration' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls */}
          <div className="lg:col-span-5 bg-[#161922] border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              Autonomous Bug Hunter Controls
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Exploration Agent uses vision-based DOM understanding and state machine tracking to navigate applications like a human tester, injecting edge case payloads.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Target Route / URL Path:
                </label>
                <input
                  type="text"
                  value={exploreRoute}
                  onChange={(e) => setExploreRoute(e.target.value)}
                  className="w-full bg-[#111318] border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-cyan-300 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Goal-Directed Exploration Objective:
                </label>
                <textarea
                  value={exploreGoal}
                  onChange={(e) => setExploreGoal(e.target.value)}
                  rows={3}
                  className="w-full bg-[#111318] border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                ></textarea>
              </div>

              <button
                onClick={handleExplore}
                disabled={isExploring}
                className="w-full py-2.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition flex items-center justify-center gap-2 shadow-lg shadow-blue-900/30 disabled:opacity-50"
              >
                {isExploring ? (
                  <>
                    <Activity className="w-4 h-4 animate-spin" />
                    Agent Navigating Target App...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Execute Exploration Agent Step
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Visual State & Agent Decision Window */}
          <div className="lg:col-span-7 bg-[#161922] border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-400" />
                Live Vision Frame & Decision Stream
              </span>
              <span className="font-mono text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                Route: {exploreRoute}
              </span>
            </div>

            {/* Simulated Vision Viewport */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 min-h-[220px] flex flex-col justify-between relative overflow-hidden">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 border-b border-slate-900 pb-2">
                <span>Viewport: 1440x900</span>
                <span>DOM Elements Identified: 84</span>
              </div>

              {exploreResult ? (
                <div className="space-y-3 py-4">
                  <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-lg p-3">
                    <span className="text-[10px] uppercase font-bold text-indigo-300 block mb-1">
                      Next Autonomous Action:
                    </span>
                    <p className="text-xs font-mono font-semibold text-white">{exploreResult.nextAction}</p>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
                    <span className="text-[10px] uppercase font-bold text-cyan-300 block mb-1">
                      Agent Reasoning & Vision Analysis:
                    </span>
                    <p className="text-xs text-slate-300">{exploreResult.reasoning}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 text-slate-500 space-y-2">
                  <Compass className="w-8 h-8 mx-auto text-slate-600 animate-pulse" />
                  <p className="text-xs">Click 'Execute Exploration Agent Step' to trigger autonomous decision loop.</p>
                </div>
              )}

              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-900">
                <span>Multi-Modal Assertion: Active</span>
                <span>Console Anomaly Detector: 0 Errors</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {agentTab === 'generation' && (
        <div className="bg-[#161922] border border-slate-800 rounded-xl p-6 shadow-lg space-y-6">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Code2 className="w-5 h-5 text-blue-400" />
              4.3 Natural Language Test Code Generation Agent
            </h3>
            <p className="text-xs text-slate-400">
              Converts natural language feature descriptions, session replays, or PR specifications into executable Playwright, Cypress, or Vitest code.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-semibold text-slate-300">Natural Language Requirement / Spec:</label>
              <textarea
                value={genPrompt}
                onChange={(e) => setGenPrompt(e.target.value)}
                rows={4}
                className="w-full bg-[#111318] border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              ></textarea>
            </div>

            <div className="space-y-4 bg-[#111318] border border-slate-800 rounded-xl p-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Target Framework:</label>
                <select
                  value={genFramework}
                  onChange={(e) => setGenFramework(e.target.value)}
                  className="w-full bg-[#161922] border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                >
                  <option value="playwright">Playwright (TypeScript)</option>
                  <option value="cypress">Cypress (JavaScript)</option>
                  <option value="vitest">Vitest / Jest</option>
                  <option value="k6">k6 Performance Script</option>
                </select>
              </div>

              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full py-2.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition flex items-center justify-center gap-2 shadow disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Activity className="w-4 h-4 animate-spin" />
                    Generating Test...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Synthesize Executable Test
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {agentTab === 'healing' && (
        <div className="bg-[#161922] border border-slate-800 rounded-xl p-6 shadow-lg space-y-6">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Wrench className="w-5 h-5 text-emerald-400" />
              4.4 Self-Healing Test Infrastructure Agent
            </h3>
            <p className="text-xs text-slate-400">
              When UI layout or data-testid attributes change, the Healing Agent evolves DOM selectors using surrounding structure and optical vision fallback.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4 bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Select Broken Test:</label>
                <select
                  value={selectedTestId}
                  onChange={(e) => setSelectedTestId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                >
                  {tests.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.framework})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Broken / Outdated Selector:</label>
                <input
                  type="text"
                  value={brokenSelector}
                  onChange={(e) => setBrokenSelector(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-rose-300"
                />
              </div>

              <button
                onClick={handleHeal}
                disabled={isHealing}
                className="w-full py-2.5 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition flex items-center justify-center gap-2 shadow disabled:opacity-50"
              >
                {isHealing ? (
                  <>
                    <Activity className="w-4 h-4 animate-spin" />
                    Healing Selector...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Heal Test Selector Now
                  </>
                )}
              </button>

              {healSuccessMsg && (
                <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-lg text-xs text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {healSuccessMsg}
                </div>
              )}
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
              <span className="text-slate-400 font-sans font-bold text-xs uppercase block border-b border-slate-800 pb-2">
                Selector Evolution Strategy
              </span>
              <div className="space-y-2 text-slate-300">
                <div className="p-2 bg-slate-900 rounded border border-slate-800">
                  <span className="text-rose-400 block font-semibold">1. Selector evolution:</span>
                  <p className="text-[11px] text-slate-400">Match nearby aria-labels, button text, or CSS structural hierarchy.</p>
                </div>
                <div className="p-2 bg-slate-900 rounded border border-slate-800">
                  <span className="text-amber-400 block font-semibold">2. Vision fallback:</span>
                  <p className="text-[11px] text-slate-400">If DOM selector completely changes, compare screenshot baselines to locate visually.</p>
                </div>
                <div className="p-2 bg-slate-900 rounded border border-slate-800">
                  <span className="text-emerald-400 block font-semibold">3. Auto PR update:</span>
                  <p className="text-[11px] text-slate-400">Write healed locator back to test repository and open PR automatically.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {agentTab === 'logs' && (
        <div className="bg-[#161922] border border-slate-800 rounded-xl p-6 shadow-lg space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            Live Agent Action & Decision Log Stream
          </h3>

          <div className="space-y-2 font-mono text-xs">
            {logs.map((log) => (
              <div
                key={log.id}
                className="p-3 bg-[#111318] border border-slate-800/80 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3">
                  <span className="text-slate-500 text-[10px]">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-950 text-indigo-300 border border-indigo-800/50">
                    {log.agentName}
                  </span>
                  <span className="text-slate-200 font-sans text-xs">{log.details}</span>
                </div>

                <span
                  className={`text-[10px] font-bold uppercase ${
                    log.status === 'success'
                      ? 'text-emerald-400'
                      : log.status === 'warning'
                      ? 'text-amber-400'
                      : 'text-cyan-400'
                  }`}
                >
                  [{log.status}]
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
