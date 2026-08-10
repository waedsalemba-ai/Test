import { TestEngine } from './base.js';
import { PlaywrightEngine } from './playwrightEngine.js';
import { ApiEngine } from './apiEngine.js';
import { K6Engine } from './k6Engine.js';
import { ZapEngine } from './zapEngine.js';
import { SemgrepEngine } from './semgrepEngine.js';
import { GitleaksEngine } from './gitleaksEngine.js';
import { AxeEngine } from './axeEngine.js';
import { VisualEngine } from './visualEngine.js';
import { MobileEngine } from './mobileEngine.js';
import { EngineName } from '../types.js';

export * from './base.js';
export * from './playwrightEngine.js';
export * from './apiEngine.js';
export * from './k6Engine.js';
export * from './zapEngine.js';
export * from './semgrepEngine.js';
export * from './gitleaksEngine.js';
export * from './axeEngine.js';
export * from './visualEngine.js';
export * from './mobileEngine.js';

const engineInstances: Record<string, TestEngine> = {
  e2e: new PlaywrightEngine(),
  api: new ApiEngine(),
  performance: new K6Engine(),
  security: new ZapEngine(),
  static_analysis: new SemgrepEngine(),
  secret_detection: new GitleaksEngine(),
  accessibility: new AxeEngine(),
  visual_regression: new VisualEngine(),
  mobile: new MobileEngine(),
};

export function getEngine(name: EngineName): TestEngine | null {
  return engineInstances[name] || null;
}

export function getAllEngines(): TestEngine[] {
  return Object.values(engineInstances);
}
