import {
  EngineName,
  EngineStatus,
  BugSeverity,
  BugLocation,
  Reproduction,
  SuggestedFix,
  TargetType,
} from '../types.js';

export interface Evidence {
  id: string;
  type: 'log' | 'screenshot' | 'header' | 'har' | 'report' | 'code_snippet' | 'network_trace';
  title: string;
  content: string;
  mimeType?: string;
  timestamp: string;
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
