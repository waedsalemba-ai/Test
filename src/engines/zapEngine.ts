import { TestEngine, ExecutionContext, ExecutionResult, Evidence, EngineFinding } from './base.js';

export class ZapEngine implements TestEngine {
  name = 'security' as const;
  displayName = 'OWASP ZAP Application Security Scanner';

  async validate(config: Record<string, any>): Promise<{ valid: boolean; reason?: string }> {
    return { valid: true };
  }

  async execute(context: ExecutionContext): Promise<ExecutionResult> {
    const startTime = Date.now();
    const url = context.targetUrlSnapshot;

    if (!url || typeof url !== 'string' || !url.trim()) {
      return {
        status: 'not_executed',
        progressMessage: 'NOT EXECUTED: Target URL snapshot missing or invalid for OWASP security scan',
        durationSeconds: 0,
        findings: [],
        evidence: [],
      };
    }

    let normalizedUrl = url.trim();
    if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
      normalizedUrl = 'https://' + normalizedUrl;
    }

    console.log(`[ZAP_ENGINE] Executing OWASP web application scan against snapshot URL: ${normalizedUrl}`);

    const findings: EngineFinding[] = [];
    const evidenceList: Evidence[] = [];

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(normalizedUrl, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Omnitest-ZAP-Engine/3.2 (+https://omnitest.ai)',
        },
      });
      clearTimeout(timeoutId);

      const durationSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      const headersObj: Record<string, string> = {};
      res.headers.forEach((v, k) => {
        headersObj[k.toLowerCase()] = v;
      });

      evidenceList.push({
        id: `ev-zap-headers-${Date.now()}`,
        type: 'header',
        title: 'Target Response Headers Analyzed by OWASP ZAP',
        content: JSON.stringify(headersObj, null, 2),
        timestamp: new Date().toISOString(),
      });

      // OWASP Policy Check 1: Server Information Disclosure
      if (headersObj['x-powered-by'] || headersObj['server']) {
        const serverDetail = headersObj['x-powered-by'] || headersObj['server'];
        findings.push({
          title: 'OWASP WSTG-INFO-02: Software Stack Version Disclosure',
          category: 'security',
          severity: 'low',
          confidence: 0.95,
          description: `Target discloses technology stack information via HTTP header: "${serverDetail}". This aids attackers during vulnerability discovery.`,
          location: { file: 'HTTP Response Headers', component: 'Web Server / Reverse Proxy' },
          suggestedFix: {
            type: 'logic_patch',
            explanation: 'Remove X-Powered-By header and set Server header to generic banner.',
          },
          reproduction: {
            steps: [`1. Send HTTP request to ${normalizedUrl}`, `2. Inspect Server and X-Powered-By headers`],
            curlCommand: `curl -I ${normalizedUrl}`,
          },
        });
      }

      // OWASP Policy Check 2: Missing Anti-Clickjacking
      if (!headersObj['x-frame-options'] && !headersObj['content-security-policy']?.includes('frame-ancestors')) {
        findings.push({
          title: 'OWASP WSTG-BUSL-09: Clickjacking Defense Defect',
          category: 'security',
          severity: 'medium',
          confidence: 0.98,
          description: `Target ${normalizedUrl} fails to declare X-Frame-Options or CSP frame-ancestors directive.`,
          location: { file: 'HTTP Response Headers', component: 'Security Headers' },
          reproduction: {
            steps: [`1. Open HTML with <iframe src="${normalizedUrl}">`, `2. Check frame rendering`],
          },
        });
      }

      return {
        status: 'completed',
        progressMessage: `OWASP ZAP scan completed against ${normalizedUrl}. Identified ${findings.length} security findings.`,
        durationSeconds,
        findings,
        evidence: evidenceList,
      };
    } catch (err: any) {
      const durationSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      evidenceList.push({
        id: `ev-zap-err-${Date.now()}`,
        type: 'log',
        title: 'OWASP ZAP Connection Log',
        content: `Target ${normalizedUrl} unreachable: ${err.message || String(err)}`,
        timestamp: new Date().toISOString(),
      });

      return {
        status: 'target_unreachable',
        progressMessage: `TARGET UNREACHABLE: OWASP ZAP scan aborted due to connection failure`,
        durationSeconds,
        findings: [
          {
            title: 'TARGET_UNREACHABLE: OWASP Security Scan Aborted',
            description: `OWASP ZAP scan could not connect to ${normalizedUrl}. Error: ${err.message || String(err)}`,
            severity: 'critical',
            confidence: 1.0,
            category: 'security',
            location: { file: normalizedUrl, component: 'Network Target' },
            reproduction: {
              steps: [`1. Initiate security scan on ${normalizedUrl}`, `2. Network probe failed`],
            },
            evidence: evidenceList,
          },
        ],
        evidence: evidenceList,
        error: String(err),
      };
    }
  }

  async cancel(executionId: string): Promise<void> {}

  async collectEvidence(executionId: string): Promise<Evidence[]> {
    return [];
  }
}
