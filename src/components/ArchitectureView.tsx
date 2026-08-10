import React from 'react';
import { Database, ShieldCheck, Server, HardDrive, Layers, Lock, Cpu } from 'lucide-react';

export function ArchitectureView() {
  return (
    <div className="space-y-6">
      <div className="bg-[#161922] border border-slate-800 rounded-xl p-5 shadow-lg">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">10. Database Schema & 12. Deployment Topology</h2>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          PostgreSQL relational storage for Targets, Scans, Bugs, Bug Correlations, and Tests alongside worker pool deployment architecture.
        </p>
      </div>

      {/* Database Relational Tables Diagram */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Table 1: Targets */}
        <div className="bg-[#161922] border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-blue-400 font-bold">
            <span>TABLE targets</span>
            <span>UUID PK</span>
          </div>
          <ul className="space-y-1 text-slate-300">
            <li><span className="text-emerald-400">id</span> UUID PRIMARY KEY</li>
            <li><span className="text-slate-400">name</span> VARCHAR(255) NOT NULL</li>
            <li><span className="text-slate-400">type</span> ENUM('url','app_binary','...')</li>
            <li><span className="text-slate-400">url</span> VARCHAR(2048)</li>
            <li><span className="text-slate-400">tech_stack</span> JSONB</li>
            <li><span className="text-slate-400">created_at</span> TIMESTAMP DEFAULT NOW()</li>
          </ul>
        </div>

        {/* Table 2: Scans */}
        <div className="bg-[#161922] border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-blue-400 font-bold">
            <span>TABLE scans</span>
            <span>UUID PK</span>
          </div>
          <ul className="space-y-1 text-slate-300">
            <li><span className="text-emerald-400">id</span> UUID PRIMARY KEY</li>
            <li><span className="text-amber-400">target_id</span> UUID REFERENCES targets(id)</li>
            <li><span className="text-slate-400">status</span> ENUM('pending','running','completed')</li>
            <li><span className="text-slate-400">progress</span> DECIMAL(5,2)</li>
            <li><span className="text-slate-400">config</span> JSONB</li>
            <li><span className="text-slate-400">summary</span> JSONB</li>
          </ul>
        </div>

        {/* Table 3: Bugs */}
        <div className="bg-[#161922] border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-rose-400 font-bold">
            <span>TABLE bugs</span>
            <span>UUID PK</span>
          </div>
          <ul className="space-y-1 text-slate-300">
            <li><span className="text-emerald-400">id</span> UUID PRIMARY KEY</li>
            <li><span className="text-amber-400">scan_id</span> UUID REFERENCES scans(id)</li>
            <li><span className="text-slate-400">bug_id</span> VARCHAR(50) UNIQUE</li>
            <li><span className="text-slate-400">severity</span> ENUM('critical','high','...')</li>
            <li><span className="text-slate-400">confidence</span> DECIMAL(3,2)</li>
            <li><span className="text-slate-400">affected_layers</span> JSONB</li>
            <li><span className="text-slate-400">reproduction</span> JSONB</li>
            <li><span className="text-slate-400">suggested_fix</span> JSONB</li>
          </ul>
        </div>

        {/* Table 4: Bug Correlations */}
        <div className="bg-[#161922] border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-amber-400 font-bold">
            <span>TABLE bug_correlations</span>
            <span>UUID PK</span>
          </div>
          <ul className="space-y-1 text-slate-300">
            <li><span className="text-emerald-400">id</span> UUID PRIMARY KEY</li>
            <li><span className="text-amber-400">primary_bug_id</span> UUID REFERENCES bugs(id)</li>
            <li><span className="text-amber-400">related_bug_id</span> UUID REFERENCES bugs(id)</li>
            <li><span className="text-slate-400">correlation_type</span> VARCHAR(100)</li>
            <li><span className="text-slate-400">explanation</span> TEXT</li>
          </ul>
        </div>

        {/* Table 5: Tests */}
        <div className="bg-[#161922] border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-cyan-400 font-bold">
            <span>TABLE tests</span>
            <span>UUID PK</span>
          </div>
          <ul className="space-y-1 text-slate-300">
            <li><span className="text-emerald-400">id</span> UUID PRIMARY KEY</li>
            <li><span className="text-amber-400">target_id</span> UUID REFERENCES targets(id)</li>
            <li><span className="text-slate-400">name</span> VARCHAR(255)</li>
            <li><span className="text-slate-400">debt_score</span> DECIMAL(5,2)</li>
            <li><span className="text-slate-400">flakiness_rate</span> DECIMAL(5,2)</li>
            <li><span className="text-slate-400">source</span> TEXT</li>
          </ul>
        </div>

        {/* Table 6: Engine Results */}
        <div className="bg-[#161922] border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-purple-400 font-bold">
            <span>TABLE engine_results</span>
            <span>UUID PK</span>
          </div>
          <ul className="space-y-1 text-slate-300">
            <li><span className="text-emerald-400">id</span> UUID PRIMARY KEY</li>
            <li><span className="text-amber-400">scan_id</span> UUID REFERENCES scans(id)</li>
            <li><span className="text-slate-400">engine_name</span> VARCHAR(100)</li>
            <li><span className="text-slate-400">status</span> ENUM('queued','running','...')</li>
            <li><span className="text-slate-400">duration_seconds</span> DECIMAL(8,2)</li>
          </ul>
        </div>
      </div>

      {/* 12.1 High-Level Infrastructure Topology */}
      <div className="bg-[#161922] border border-slate-800 rounded-xl p-6 shadow-lg space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Server className="w-4 h-4 text-indigo-400" />
          12.1 Kubernetes & Worker Pool Deployment Topology
        </h3>

        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-slate-300 space-y-3 overflow-x-auto">
          <div className="text-cyan-400 text-center font-bold">Load Balancer (TLS 1.3 Ingress)</div>
          <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
            <div className="p-2 bg-slate-900 rounded border border-slate-800">Web UI (React SPA)</div>
            <div className="p-2 bg-slate-900 rounded border border-slate-800">API Gateway (Express)</div>
            <div className="p-2 bg-slate-900 rounded border border-slate-800">Webhook Listener</div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
            <div className="p-2 bg-slate-900 rounded border border-slate-800">Scan Queue (Redis Cluster)</div>
            <div className="p-2 bg-slate-900 rounded border border-slate-800">AI Service (Gemini API)</div>
            <div className="p-2 bg-slate-900 rounded border border-slate-800">Analytics Engine</div>
          </div>
          <div className="p-3 bg-indigo-950/40 border border-indigo-500/30 rounded text-center">
            <span className="text-indigo-300 font-bold block mb-1">Worker Pool (Kubernetes Jobs Auto-Scaled HPA)</span>
            <div className="flex flex-wrap justify-center gap-2 text-[10px] text-slate-400">
              <span className="px-2 py-0.5 bg-slate-900 rounded border border-slate-800">Crawler Worker</span>
              <span className="px-2 py-0.5 bg-slate-900 rounded border border-slate-800">Playwright E2E Pod</span>
              <span className="px-2 py-0.5 bg-slate-900 rounded border border-slate-800">OWASP ZAP Fuzzer</span>
              <span className="px-2 py-0.5 bg-slate-900 rounded border border-slate-800">Semgrep AST Pod</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
