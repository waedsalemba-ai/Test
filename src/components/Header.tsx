import React from 'react';
import { Target, PlatformMetrics } from '../types';
import { getTargetTypeIcon } from './CommonIcons';
import {
  ShieldCheck,
  Zap,
  Play,
  Cpu,
  Activity,
  Layers,
  Sparkles,
  Database,
  Terminal,
  FileCode,
  Flame,
  Bot,
  SlidersHorizontal,
  FileText,
} from 'lucide-react';

interface HeaderProps {
  targets: Target[];
  selectedTargetId: string;
  onSelectTarget: (id: string) => void;
  onOpenNewScanModal: () => void;
  onOpenNewTargetModal: () => void;
  metrics: PlatformMetrics;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  totalOpenBugs: number;
}

export function Header({
  targets,
  selectedTargetId,
  onSelectTarget,
  onOpenNewScanModal,
  onOpenNewTargetModal,
  metrics,
  activeTab,
  setActiveTab,
  totalOpenBugs,
}: HeaderProps) {
  const currentTarget = targets.find((t) => t.id === selectedTargetId) || targets[0];

  const navItems = [
    { id: 'dashboard', label: 'Dashboard & Targets', icon: <Layers className="w-4 h-4" /> },
    {
      id: 'bugs',
      label: 'Bug Hunter & Correlations',
      icon: <ShieldCheck className="w-4 h-4 text-rose-400" />,
      badge: totalOpenBugs > 0 ? totalOpenBugs : undefined,
    },
    { id: 'reports', label: 'Final Reports', icon: <FileText className="w-4 h-4 text-orange-400" /> },
    { id: 'agents', label: 'AI Agents Hub', icon: <Bot className="w-4 h-4 text-blue-400" /> },
    { id: 'assertions', label: 'Multi-Modal Assertions', icon: <SlidersHorizontal className="w-4 h-4 text-cyan-400" /> },
    { id: 'debt', label: 'Test Debt & Smart CI', icon: <Flame className="w-4 h-4 text-amber-400" /> },
    { id: 'architecture', label: 'Postgres & Topology', icon: <Database className="w-4 h-4 text-emerald-400" /> },
    { id: 'api_docs', label: 'REST API & Playground', icon: <Terminal className="w-4 h-4 text-purple-400" /> },
  ];

  return (
    <header className="bg-[#111318]/90 border-b border-slate-800 text-slate-100 sticky top-0 z-40 shadow-xl backdrop-blur-md">
      {/* Top Banner Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-8 h-8 bg-blue-600 rounded-lg font-bold text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]">
            <span className="text-lg leading-none">Ω</span>
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white font-sans">Omnitest</h1>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-wider">
                Production AI v2.6
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Unified Multi-Layer Discovery & Autonomous Self-Healing Engine
            </p>
          </div>
        </div>

        {/* Target Selector & Main Actions */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          {/* Target Dropdown */}
          <div className="flex items-center gap-2 bg-[#161922] border border-slate-800 hover:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300 shadow-inner transition">
            <span className="text-slate-400 font-medium hidden sm:inline">Active Target:</span>
            <div className="flex items-center gap-1.5 font-semibold text-white">
              {currentTarget?.type && getTargetTypeIcon(currentTarget.type)}
              <select
                value={selectedTargetId || currentTarget?.id || ''}
                onChange={(e) => {
                  if (e.target.value === '__add_new__') {
                    onOpenNewTargetModal();
                  } else {
                    onSelectTarget(e.target.value);
                  }
                }}
                className="bg-[#161922] text-white font-medium focus:outline-none cursor-pointer pr-1 text-xs py-0.5 rounded"
              >
                {targets.map((t) => (
                  <option key={t.id} value={t.id} className="bg-[#111318] text-slate-200">
                    {t.name} ({t.type ? t.type.toUpperCase() : 'URL'})
                  </option>
                ))}
                <option value="__add_new__" className="bg-[#111318] text-blue-400 font-bold">
                  + Ingest Target Application...
                </option>
              </select>
            </div>
          </div>

          <button
            onClick={onOpenNewTargetModal}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            + Ingest Target
          </button>

          <button
            onClick={onOpenNewScanModal}
            className="px-4 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition flex items-center gap-1.5 shadow-lg shadow-blue-900/30 active:scale-95"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Run Multi-Layer Scan
          </button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/80 overflow-x-auto">
        <nav className="flex space-x-1 sm:space-x-3 py-2 min-w-max">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
