import React from 'react';
import { TargetType } from '../types';
import {
  Globe,
  Smartphone,
  FolderArchive,
  Box,
  Monitor,
  ShieldAlert,
  Zap,
  Cpu,
  Layers,
  Sparkles,
} from 'lucide-react';

export function getTargetTypeIcon(type: TargetType) {
  switch (type) {
    case 'url':
      return <Globe className="w-4 h-4 text-emerald-400" />;
    case 'app_binary':
      return <Smartphone className="w-4 h-4 text-indigo-400" />;
    case 'source_archive':
      return <FolderArchive className="w-4 h-4 text-amber-400" />;
    case 'container':
      return <Box className="w-4 h-4 text-cyan-400" />;
    case 'desktop_binary':
      return <Monitor className="w-4 h-4 text-purple-400" />;
    default:
      return <Globe className="w-4 h-4 text-slate-400" />;
  }
}

export function getSeverityBadgeClass(severity: string) {
  switch (severity.toLowerCase()) {
    case 'critical':
      return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
    case 'high':
      return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    case 'medium':
      return 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30';
    case 'low':
      return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    default:
      return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
  }
}

export function getEngineBadge(engineName: string) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono font-medium bg-slate-800 text-slate-300 border border-slate-700">
      <Cpu className="w-3 h-3 text-cyan-400" />
      {engineName}
    </span>
  );
}
