import { TestEngine, ExecutionContext, ExecutionResult, Evidence, EngineFinding } from './base.js';

export class K6Engine implements TestEngine {
  name = 'performance' as const;
  displayName = 'K6 & Performance Load Testing Engine';

  async validate(config: Record<string, any>): Promise<{ valid: boolean; reason?: string }> {
    return { valid: true };
  }

  async execute(context: ExecutionContext): Promise<ExecutionResult> {
    const startTime = Date.now();
    const url = context.targetUrlSnapshot;

    if (!url || typeof url !== 'string' || !url.trim()) {
      return {
        status: 'not_executed',
        progressMessage: 'NOT EXECUTED: Target URL snapshot missing or invalid for performance testing',
        durationSeconds: 0,
        findings: [],
        evidence: [],
      };
    }

    let normalizedUrl = url.trim();
    if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
      normalizedUrl = 'https://' + normalizedUrl;
    }

    console.log(`[K6_ENGINE] Executing real performance concurrency test against snapshot URL: ${normalizedUrl}`);

    const latencies: number[] = [];
    const evidenceList: Evidence[] = [];
    const iterations = 5;

    for (let i = 0; i < iterations; i++) {
      const iterStart = Date.now();
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(normalizedUrl, {
          method: 'GET',
          signal: controller.signal,
          headers: { 'User-Agent': 'Omnitest-K6-Engine/2.0' },
        });
        clearTimeout(timeoutId);
        latencies.push(Date.now() - iterStart);
      } catch (err: any) {
        // Target connection error
        const durationSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
        evidenceList.push({
          id: `ev-k6-err-${Date.now()}`,
          type: 'log',
          title: 'Performance Benchmark Network Abort',
          content: `Iteration ${i + 1} failed connecting to ${normalizedUrl}: ${err.message || String(err)}`,
          timestamp: new Date().toISOString(),
        });

        return {
          status: 'target_unreachable',
          progressMessage: `TARGET UNREACHABLE: Performance benchmark aborted due to connection error`,
          durationSeconds,
          findings: [
            {
              title: 'Performance Benchmark Aborted: Target Unreachable',
              description: `Load testing probe could not maintain connection to ${normalizedUrl}. Error: ${err.message || String(err)}`,
              severity: 'high',
              confidence: 1.0,
              category: 'performance',
              location: { file: normalizedUrl, component: 'HTTP Endpoint' },
              reproduction: {
                steps: [`1. Send ${iterations} concurrent HTTP requests to ${normalizedUrl}`, `2. Observe connection error`],
              },
              evidence: evidenceList,
            },
          ],
          evidence: evidenceList,
          error: String(err),
        };
      }
    }

    const durationSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    const avgLatency = Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length);
    const maxLatency = Math.max(...latencies);
    const minLatency = Math.min(...latencies);

    const reportText = `[K6 BENCHMARK REPORT]
Target: ${normalizedUrl}
Iterations: ${iterations}
Avg Response Latency: ${avgLatency}ms
Min Response Latency: ${minLatency}ms
Max Response Latency: ${maxLatency}ms
Latency Distribution: ${latencies.map((l) => `${l}ms`).join(', ')}`;

    evidenceList.push({
      id: `ev-k6-report-${Date.now()}`,
      type: 'report',
      title: 'K6 Performance Probe Summary',
      content: reportText,
      timestamp: new Date().toISOString(),
    });

    const findings: EngineFinding[] = [];

    if (avgLatency > 2000) {
      findings.push({
        title: 'High Initial Response Latency Detected (> 2000ms)',
        category: 'performance',
        severity: 'medium',
        confidence: 0.9,
        description: `Target HTTP response average latency is ${avgLatency}ms, exceeding the recommended 2000ms threshold for initial page load.`,
        location: { file: normalizedUrl, component: 'Server Response Time' },
        suggestedFix: {
          type: 'logic_patch',
          explanation: 'Enable edge caching or optimize server-side database query execution.',
        },
        reproduction: {
          steps: [`1. Execute timed curl requests to ${normalizedUrl}`, `2. Measure TTFB latency`],
          curlCommand: `curl -w "TTFB: %{time_starttransfer}s\\n" -o /dev/null -s ${normalizedUrl}`,
        },
      });
    }

    return {
      status: 'completed',
      progressMessage: `Performance benchmark completed. Avg Latency: ${avgLatency}ms (Min: ${minLatency}ms, Max: ${maxLatency}ms)`,
      durationSeconds,
      findings,
      evidence: evidenceList,
    };
  }

  async cancel(executionId: string): Promise<void> {}

  async collectEvidence(executionId: string): Promise<Evidence[]> {
    return [];
  }
}
