import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { BugCorrelationView } from './components/BugCorrelationView';
import { AgentHubView } from './components/AgentHubView';
import { MultiModalAssertionsView } from './components/MultiModalAssertionsView';
import { TestDebtView } from './components/TestDebtView';
import { ArchitectureView } from './components/ArchitectureView';
import { ApiDocsView } from './components/ApiDocsView';
import { ReportsView } from './components/ReportsView';
import { NewScanModal } from './components/NewScanModal';
import { NewTargetModal } from './components/NewTargetModal';

import {
  Target,
  Scan,
  Bug,
  TestItem,
  MultiModalAssertion,
  AgentActionLog,
  PlatformMetrics,
  EngineName,
  TargetType,
} from './types';

const DEFAULT_METRICS: PlatformMetrics = {
  totalScans: 0,
  totalBugsDiscovered: 0,
  correlatedInsightsCount: 0,
  prsGenerated: 0,
  avgCiTimeSavedPercent: 0,
  overallTestDebtIndex: 0,
  activeAgents: 4,
};

const DEFAULT_TARGETS: Target[] = [
  {
    id: 'target-001',
    name: 'Local Application',
    type: 'url',
    url: 'http://localhost:3000',
    environment: 'local',
    techStack: { frontend: ['React 18', 'Tailwind CSS', 'Vite'], backend: ['Express', 'TypeScript', 'Drizzle ORM'], database: ['PostgreSQL'], apiStyle: ['REST'] },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'target-002',
    name: 'OmniStore E-Commerce Live Portal',
    type: 'url',
    url: 'https://demo-ecommerce.app',
    environment: 'production',
    techStack: { frontend: ['React 19', 'Next.js 15'], backend: ['Express', 'TypeScript'], database: ['PostgreSQL', 'Redis'], apiStyle: ['REST', 'GraphQL'] },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'target-003',
    name: 'Fintech Mobile Wallet App',
    type: 'app_binary',
    storagePath: 'builds/finwallet-v3.2.0.apk',
    environment: 'staging',
    techStack: { frontend: ['React Native'], backend: ['Go Fiber'], database: ['MongoDB'], apiStyle: ['gRPC'] },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export default function App() {
  const [targets, setTargets] = useState<Target[]>(DEFAULT_TARGETS);
  const [selectedTargetId, setSelectedTargetId] = useState<string>('target-001');
  const [scans, setScans] = useState<Scan[]>([]);
  const [bugs, setBugs] = useState<Bug[]>([]);
  const [tests, setTests] = useState<TestItem[]>([]);
  const [assertions] = useState<MultiModalAssertion[]>([]);
  const [logs, setLogs] = useState<AgentActionLog[]>([]);
  const [metrics, setMetrics] = useState<PlatformMetrics>(DEFAULT_METRICS);

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedBugId, setSelectedBugId] = useState<string>('');

  const [isScanModalOpen, setIsScanModalOpen] = useState<boolean>(false);
  const [isTargetModalOpen, setIsTargetModalOpen] = useState<boolean>(false);

  const fallbackTarget: Target = {
    id: 'target-000',
    name: 'Local Application',
    type: 'url',
    url: 'http://localhost:3000',
    environment: 'local',
    techStack: { frontend: ['React', 'Tailwind CSS'], backend: ['Express', 'TypeScript'], database: ['PostgreSQL'], apiStyle: ['REST'] },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const currentTarget = targets.find((t) => t.id === selectedTargetId) || targets[0] || fallbackTarget;

  // Fetch initial targets, scans, bugs, & status from server API on mount
  useEffect(() => {
    fetch('/api/v1/targets')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setTargets(data);
          setSelectedTargetId((prev) => (data.some((t: Target) => t.id === prev) ? prev : data[0].id));
        }
      })
      .catch((err) => console.log('Failed fetching targets:', err));

    fetch('/api/v1/scans')
      .then((res) => res.json())
      .then((data) => Array.isArray(data) && setScans(data))
      .catch((err) => console.log('Failed fetching scans:', err));

    fetch('/api/v1/bugs')
      .then((res) => res.json())
      .then((data) => Array.isArray(data) && setBugs(data))
      .catch((err) => console.log('Failed fetching bugs:', err));

    fetch('/api/v1/dashboard/metrics')
      .then((res) => res.json())
      .then((data) => data && setMetrics(data))
      .catch(() => {});

    fetch('/api/v1/logs')
      .then((res) => res.json())
      .then((data) => Array.isArray(data) && setLogs(data))
      .catch(() => {});
  }, []);

  // Fetch scans & bugs when selectedTargetId changes
  useEffect(() => {
    if (!selectedTargetId) return;

    fetch(`/api/v1/targets/${selectedTargetId}/scans`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setScans((prev) => {
            const otherScans = prev.filter((s) => s.targetId !== selectedTargetId);
            return [...data, ...otherScans];
          });
        }
      })
      .catch(() => {});

    fetch(`/api/v1/targets/${selectedTargetId}/bugs`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setBugs((prev) => {
            const otherBugs = prev.filter((b) => b.targetId && b.targetId !== selectedTargetId);
            return [...data, ...otherBugs];
          });
        }
      })
      .catch(() => {});
  }, [selectedTargetId]);

  // Poll active scans, logs, and findings in real-time when scan is running
  const hasRunningScan = scans.some((s) => s.status === 'running');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (hasRunningScan) {
      interval = setInterval(() => {
        const activeScans = scans.filter((s) => s.status === 'running');
        activeScans.forEach((activeScan) => {
          fetch(`/api/v1/scan/${activeScan.id}`)
            .then((res) => res.json())
            .then((updatedScan) => {
              if (updatedScan.id) {
                setScans((prev) => prev.map((s) => (s.id === updatedScan.id ? updatedScan : s)));
              }
            })
            .catch(() => {});

          fetch(`/api/v1/scan/${activeScan.id}/bugs`)
            .then((res) => res.json())
            .then((newBugs) => {
              if (Array.isArray(newBugs) && newBugs.length > 0) {
                setBugs((prev) => {
                  const bugMap = new Map(prev.map((b) => [b.id, b]));
                  newBugs.forEach((b) => bugMap.set(b.id, b));
                  return Array.from(bugMap.values());
                });
              }
            })
            .catch(() => {});
        });

        fetch('/api/v1/targets')
          .then((res) => res.json())
          .then((data) => Array.isArray(data) && setTargets(data))
          .catch(() => {});

        fetch('/api/v1/logs')
          .then((res) => res.json())
          .then((data) => Array.isArray(data) && setLogs(data))
          .catch(() => {});

        fetch('/api/v1/dashboard/metrics')
          .then((res) => res.json())
          .then((data) => data && setMetrics(data))
          .catch(() => {});
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [hasRunningScan, scans]);

  // Handler: Start a new scan
  const handleStartScan = async (params: {
    targetId: string;
    engines: EngineName[];
    explorationDepth: 'shallow' | 'standard' | 'deep';
    autoRemediate: boolean;
    generateTests: boolean;
  }) => {
    try {
      setSelectedTargetId(params.targetId);
      const response = await fetch('/api/v1/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await response.json();
      if (data.scan) {
        setScans((prev) => [data.scan, ...prev.filter((s) => s.id !== data.scan.id)]);
      }
    } catch (err) {
      console.warn('Scan trigger fallback:', err);
    }
  };

  // Handler: Ingest a new target
  const handleAddTarget = async (params: {
    name: string;
    type: TargetType;
    url?: string;
    storagePath?: string;
  }) => {
    try {
      const response = await fetch('/api/v1/targets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const newTarget = await response.json();
      if (newTarget.id) {
        setTargets([newTarget, ...targets]);
        setSelectedTargetId(newTarget.id);
      }
    } catch (err) {
      console.warn('Add target fallback:', err);
    }
  };

  // Handler: Remediate Bug (Create PR)
  const handleRemediateBug = async (bugId: string) => {
    try {
      const response = await fetch(`/api/v1/scan/scan-001/bugs/${bugId}/remediate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      if (data.bug) {
        setBugs(bugs.map((b) => (b.id === bugId || b.bugId === bugId ? data.bug : b)));
        setMetrics((prev) => ({ ...prev, prsGenerated: prev.prsGenerated + 1 }));
      }
    } catch (err) {
      console.warn('Remediate bug fallback:', err);
    }
  };

  // Handler: Generate Test
  const handleGenerateTest = async (prompt: string, framework: string) => {
    try {
      const response = await fetch('/api/v1/tests/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, targetId: selectedTargetId, framework }),
      });
      const data = await response.json();
      if (data.test) {
        setTests([data.test, ...tests]);
      }
    } catch (err) {
      console.warn('Generate test fallback:', err);
    }
  };

  // Handler: Heal Test
  const handleHealTest = async (testId: string, brokenSelector: string) => {
    try {
      const response = await fetch('/api/v1/tests/heal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testId, brokenSelector }),
      });
      const data = await response.json();
      if (data.test) {
        setTests(tests.map((t) => (t.id === testId ? data.test : t)));
      }
    } catch (err) {
      console.warn('Heal test fallback:', err);
    }
  };

  // Handler: Exploration Step
  const handleRunExplorationStep = async (goal: string) => {
    try {
      const response = await fetch('/api/v1/ai/explore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, currentRoute: '/checkout' }),
      });
      return await response.json();
    } catch (err) {
      return {
        nextAction: 'Navigate to payment gateway and inject invalid session tokens',
        reasoning: 'Goal-directed exploration checking token sanitization boundary',
      };
    }
  };

  // Helper to jump to bug detail tab
  const handleSelectBug = (bugId: string) => {
    setSelectedBugId(bugId);
    setActiveTab('bugs');
  };

  const totalOpenBugs = bugs.filter((b) => b.status === 'open').length;

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-slate-200 font-sans antialiased selection:bg-blue-600 selection:text-white flex flex-col">
      {/* Header Bar */}
      <Header
        targets={targets}
        selectedTargetId={selectedTargetId}
        onSelectTarget={setSelectedTargetId}
        onOpenNewScanModal={() => setIsScanModalOpen(true)}
        onOpenNewTargetModal={() => setIsTargetModalOpen(true)}
        metrics={metrics}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        totalOpenBugs={totalOpenBugs}
      />

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            metrics={metrics}
            currentTarget={currentTarget}
            scans={scans}
            bugs={bugs}
            onOpenNewScanModal={() => setIsScanModalOpen(true)}
            onOpenNewTargetModal={() => setIsTargetModalOpen(true)}
            onSelectBug={handleSelectBug}
          />
        )}

        {activeTab === 'bugs' && (
          <BugCorrelationView
            bugs={bugs}
            selectedBugId={selectedBugId}
            onRemediateBug={handleRemediateBug}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView bugs={bugs} />
        )}

        {activeTab === 'agents' && (
          <AgentHubView
            logs={logs}
            tests={tests}
            onGenerateTest={handleGenerateTest}
            onHealTest={handleHealTest}
            onRunExplorationStep={handleRunExplorationStep}
          />
        )}

        {activeTab === 'assertions' && (
          <MultiModalAssertionsView assertions={assertions} />
        )}

        {activeTab === 'debt' && (
          <TestDebtView tests={tests} onHealTest={handleHealTest} />
        )}

        {activeTab === 'architecture' && <ArchitectureView />}

        {activeTab === 'api_docs' && <ApiDocsView />}
      </main>

      {/* Modals */}
      <NewScanModal
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        targets={targets}
        selectedTargetId={selectedTargetId}
        onStartScan={handleStartScan}
      />

      <NewTargetModal
        isOpen={isTargetModalOpen}
        onClose={() => setIsTargetModalOpen(false)}
        onAddTarget={handleAddTarget}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-[#0A0B0E] py-4 text-center text-xs text-slate-500 font-mono">
        Omnitest — Unified AI-Native Testing Platform &copy; 2026. All 14 Testing Disciplines Operational.
      </footer>
    </div>
  );
}
