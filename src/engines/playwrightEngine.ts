import { TestEngine, ExecutionContext, ExecutionResult, Evidence, EngineFinding } from './base.js';
import { runPlaywrightTest } from '../workers/playwright.js';

export class PlaywrightEngine implements TestEngine {
  name = 'e2e' as const;
  displayName = 'Playwright E2E Execution Engine';

  async validate(config: Record<string, any>): Promise<{ valid: boolean; reason?: string }> {
    return { valid: true };
  }

  async execute(context: ExecutionContext): Promise<ExecutionResult> {
    const startTime = Date.now();
    const url = context.targetUrlSnapshot;

    if (!url || typeof url !== 'string' || !url.trim()) {
      return {
        status: 'not_executed',
        progressMessage: 'NOT EXECUTED: Target URL snapshot missing or invalid for E2E testing',
        durationSeconds: 0,
        findings: [],
        evidence: [],
      };
    }

    let normalizedUrl = url.trim();
    if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
      normalizedUrl = 'https://' + normalizedUrl;
    }

    console.log(`[PLAYWRIGHT_ENGINE] Executing E2E against snapshot URL: ${normalizedUrl}`);

    const pwResult = await runPlaywrightTest(normalizedUrl, '');
    const durationSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));

    const evidenceList: Evidence[] = [
      {
        id: `ev-pw-log-${Date.now()}`,
        type: 'log',
        title: 'Playwright Execution Stdout',
        content: pwResult.stdout.join('\n') || 'No stdout produced',
        timestamp: new Date().toISOString(),
      },
    ];

    if (pwResult.stderr.length > 0) {
      evidenceList.push({
        id: `ev-pw-err-${Date.now()}`,
        type: 'log',
        title: 'Playwright Stderr Logs',
        content: pwResult.stderr.join('\n'),
        timestamp: new Date().toISOString(),
      });
    }

    if (pwResult.screenshotBase64) {
      evidenceList.push({
        id: `ev-pw-ss-${Date.now()}`,
        type: 'screenshot',
        title: 'E2E Page DOM Screenshot',
        content: `data:image/jpeg;base64,${pwResult.screenshotBase64}`,
        mimeType: 'image/jpeg',
        timestamp: new Date().toISOString(),
      });
    }

    if (pwResult.status === 'error') {
      return {
        status: 'target_unreachable',
        progressMessage: `TARGET UNREACHABLE: Playwright navigation failed for ${normalizedUrl}`,
        durationSeconds,
        findings: [
          {
            title: 'Playwright E2E Navigation Failure',
            description: `Playwright browser could not load ${normalizedUrl}. Stderr: ${pwResult.stderr.join('; ')}`,
            severity: 'critical',
            confidence: 1.0,
            category: 'e2e',
            location: { file: normalizedUrl, component: 'E2E Browser Context' },
            reproduction: {
              steps: [`1. Launch Playwright Headless Chromium`, `2. Navigate to ${normalizedUrl}`, `3. Observe error: ${pwResult.error}`],
            },
            evidence: evidenceList,
          },
        ],
        evidence: evidenceList,
        error: pwResult.error,
      };
    }

    return {
      status: 'completed',
      progressMessage: `E2E Navigation completed successfully (${pwResult.executionTimeMs}ms). Page Title: "${pwResult.title || 'N/A'}"`,
      durationSeconds,
      findings: [],
      evidence: evidenceList,
    };
  }

  async cancel(executionId: string): Promise<void> {
    console.log(`[PLAYWRIGHT_ENGINE] Cancelling execution ${executionId}`);
  }

  async collectEvidence(executionId: string): Promise<Evidence[]> {
    return [];
  }
}
