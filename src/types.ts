/**
 * Omnitest — Unified AI-Native Testing Platform
 * Types and Data Schemas
 */

export type TargetType = 'url' | 'app_binary' | 'source_archive' | 'container' | 'desktop_binary';

export interface TechStack {
  frontend?: string[];
  backend?: string[];
  mobile?: string[];
  database?: string[];
  infrastructure?: string[];
  apiStyle?: string[];
}

export interface Target {
  id: string;
  name: string;
  type: TargetType;
  url?: string;
  environment?: string; // 'production' | 'staging' | 'local' | 'preview'
  authorization?: string; // 'bearer_token' | 'api_key' | 'basic_auth' | 'none'
  storagePath?: string;
  techStack: TechStack;
  createdAt: string;
  updatedAt: string;
  lastScanStatus?: 'completed' | 'running' | 'failed' | 'pending';
  activeBugsCount?: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

export type EngineName =
  | 'unit'
  | 'integration'
  | 'e2e'
  | 'api'
  | 'performance'
  | 'security'
  | 'visual_regression'
  | 'mobile'
  | 'accessibility'
  | 'chaos'
  | 'dependency_audit'
  | 'static_analysis'
  | 'secret_detection'
  | 'compliance';

export type EngineStatus =
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed'
  | 'not_executed'
  | 'engine_unavailable'
  | 'target_unreachable'
  | 'execution_error';

export interface Evidence {
  id: string;
  type: 'log' | 'screenshot' | 'header' | 'har' | 'report' | 'code_snippet' | 'network_trace';
  title: string;
  content: string;
  mimeType?: string;
  timestamp: string;
}

export interface EngineResult {
  id: string;
  scanId: string;
  engineName: EngineName;
  status: EngineStatus;
  durationSeconds: number;
  findingsCount: number;
  progressMessage?: string;
  startedAt?: string;
  completedAt?: string;
  rawDetails?: string;
  evidence?: Evidence[];
}

export interface Scan {
  id: string;
  targetId: string;
  targetName: string;
  targetType: TargetType;
  targetUrl?: string;
  targetUrlSnapshot?: string;
  targetNameSnapshot?: string;
  targetTypeSnapshot?: TargetType;
  environment?: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number; // 0 - 100
  startedAt: string;
  completedAt?: string;
  config: {
    engines: EngineName[];
    explorationDepth: 'shallow' | 'standard' | 'deep';
    autoRemediate: boolean;
    generateTests: boolean;
    targetUrl?: string;
  };
  summary: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    info: number;
    total: number;
  };
  engineResults: EngineResult[];
}

export interface ExecutionContext {
  scanId: string;
  targetId: string;
  targetUrlSnapshot: string;
  targetNameSnapshot: string;
  targetTypeSnapshot: TargetType;
  environment?: string;
  authorization?: string;
  config: Record<string, any>;
  startedAt: string;
}

export interface EngineFinding {
  title: string;
  description: string;
  severity: BugSeverity;
  confidence: number;
  category: string;
  location?: BugLocation;
  reproduction?: Reproduction;
  suggestedFix?: SuggestedFix;
  evidence?: Evidence[];
}

export interface ExecutionResult {
  status: EngineStatus;
  progressMessage: string;
  durationSeconds: number;
  findings: EngineFinding[];
  evidence: Evidence[];
  error?: string;
}

export interface TestEngine {
  name: EngineName;
  displayName: string;

  validate(config: Record<string, any>): Promise<{ valid: boolean; reason?: string }>;

  execute(context: ExecutionContext): Promise<ExecutionResult>;

  cancel(executionId: string): Promise<void>;

  collectEvidence(executionId: string): Promise<Evidence[]>;
}

export type BugSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type BugStatus = 'open' | 'confirmed' | 'false_positive' | 'fixed' | 'wont_fix';

export interface DiscoveredBy {
  engine: EngineName;
  inputType: TargetType;
  timestamp: string;
}

export interface BugLocation {
  file?: string;
  line?: number;
  column?: number;
  function?: string;
  endpoint?: string;
  component?: string;
}

export interface Exploitability {
  authRequired: boolean;
  complexity: 'low' | 'medium' | 'high';
  impact: string;
}

export interface Reproduction {
  steps: string[];
  curlCommand?: string;
  screenshotUrl?: string;
  payloadSnippet?: string;
}

export interface SuggestedFix {
  type: 'parameterized_query' | 'input_sanitization' | 'auth_check' | 'dependency_upgrade' | 'selector_fix' | 'logic_patch';
  explanation: string;
  patch?: string; // Unified diff format
  prUrl?: string | null;
  prStatus?: 'none' | 'generating' | 'opened' | 'merged';
}

export interface CorrelatedFinding {
  engine: EngineName;
  location: string;
  finding: string;
  confidence: number;
}

export interface Bug {
  id: string;
  bugId: string; // BUG-2026-XXXX
  scanId: string;
  targetId: string;
  severity: BugSeverity;
  confidence: number; // 0.00 - 1.00
  title: string;
  description: string;
  category: string;
  affectedLayers: ('api' | 'security' | 'static_analysis' | 'e2e' | 'dependency' | 'visual' | 'performance' | 'secret')[];
  discoveredBy: DiscoveredBy;
  location?: BugLocation;
  exploitability?: Exploitability;
  reproduction: Reproduction;
  suggestedFix?: SuggestedFix;
  correlatedFindings: CorrelatedFinding[];
  status: BugStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BugCorrelation {
  id: string;
  primaryBugId: string;
  relatedBugId: string;
  correlationType:
    | 'api_e2e_link'
    | 'security_code_link'
    | 'visual_functional_link'
    | 'dependency_cascade'
    | 'secret_runtime_link'
    | 'performance_functional';
  confidence: number;
  explanation: string;
}

export type TestType = 'unit' | 'integration' | 'e2e' | 'api' | 'performance' | 'security';

export interface TestItem {
  id: string;
  targetId: string;
  name: string;
  type: TestType;
  source: string;
  language: string;
  framework: string;
  debtScore: number; // 0 - 100
  flakinessRate: number; // 0.0 - 1.0
  maintenanceFrequency: number; // runs/sprints modified
  coverageContribution: number; // 0.0 - 1.0
  executionTimeMs: number;
  lastRunAt: string;
  status: 'active' | 'healed' | 'deprecated' | 'deleted';
  originalSelector?: string;
  healedSelector?: string;
}

export interface MultiModalAssertion {
  id: string;
  name: string;
  dom: {
    selector: string;
    visible: boolean;
    text: string;
    passed?: boolean;
    actualText?: string;
  };
  visual: {
    screenshot: string;
    threshold: number; // e.g. 0.05
    layoutDescription: string;
    passed?: boolean;
    diffPercent?: number;
  };
  api: {
    endpoint: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    expectedStatus: number;
    expectedResponsePartial: Record<string, unknown>;
    passed?: boolean;
    actualStatus?: number;
  };
  log: {
    maxErrorCount: number;
    passed?: boolean;
    actualErrorCount?: number;
    errorLogs?: string[];
  };
  accessibility: {
    minContrastRatio: number; // e.g. 4.5
    requiredAriaLabel: string;
    passed?: boolean;
    actualContrastRatio?: number;
  };
  overallPassed?: boolean;
  diagnosis?: string;
}

export interface AgentActionLog {
  id: string;
  agentName: 'Exploration Agent' | 'Generation Agent' | 'Healing Agent' | 'Analysis Agent' | 'Remediation Agent' | 'Prediction Agent';
  actionType: 'navigate' | 'click' | 'input' | 'inspect' | 'patch' | 'correlate' | 'heal' | 'predict';
  timestamp: string;
  details: string;
  status: 'success' | 'warning' | 'info' | 'error';
  screenshotUrl?: string;
}

export interface PlatformMetrics {
  totalScans: number;
  totalBugsDiscovered: number;
  correlatedInsightsCount: number;
  prsGenerated: number;
  avgCiTimeSavedPercent: number;
  overallTestDebtIndex: number;
  activeAgents: number;
}
