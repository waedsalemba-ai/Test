import { TestEngine, ExecutionContext, ExecutionResult, Evidence, EngineFinding } from './base.js';

export class ApiEngine implements TestEngine {
  name = 'api' as const;
  displayName = 'REST & API Security Probe Engine';

  async validate(config: Record<string, any>): Promise<{ valid: boolean; reason?: string }> {
    return { valid: true };
  }

  async execute(context: ExecutionContext): Promise<ExecutionResult> {
    const startTime = Date.now();
    const url = context.targetUrlSnapshot;

    if (!url || typeof url !== 'string' || !url.trim()) {
      return {
        status: 'not_executed',
        progressMessage: 'NOT EXECUTED: Target URL snapshot missing or invalid for API probe',
        durationSeconds: 0,
        findings: [],
        evidence: [],
      };
    }

    let normalizedUrl = url.trim();
    if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
      normalizedUrl = 'https://' + normalizedUrl;
    }

    console.log(`[API_ENGINE] Executing real HTTP probe against snapshot URL: ${normalizedUrl}`);

    const findings: EngineFinding[] = [];
    const evidenceList: Evidence[] = [];

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const reqHeaders: Record<string, string> = {
        'User-Agent': 'Omnitest-API-Engine/3.0 (+https://omnitest.ai)',
        'Accept': 'application/json, text/html, */*',
      };

      if (context.authorization) {
        reqHeaders['Authorization'] = context.authorization;
      }

      const res = await fetch(normalizedUrl, {
        signal: controller.signal,
        headers: reqHeaders,
      });
      clearTimeout(timeoutId);

      const latencyMs = Date.now() - startTime;
      const durationSeconds = Math.max(1, Math.round(latencyMs / 1000));
      const resHeadersObj: Record<string, string> = {};

      res.headers.forEach((val, key) => {
        resHeadersObj[key.toLowerCase()] = val;
      });

      const headerText = Object.entries(resHeadersObj)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n');

      evidenceList.push({
        id: `ev-api-hdr-${Date.now()}`,
        type: 'header',
        title: `HTTP ${res.status} ${res.statusText} Response Headers`,
        content: headerText || 'No headers returned',
        timestamp: new Date().toISOString(),
      });

      // Security header audits
      if (!resHeadersObj['strict-transport-security'] && normalizedUrl.startsWith('https:')) {
        findings.push({
          title: 'Missing HTTP Strict-Transport-Security (HSTS) Header',
          category: 'security',
          severity: 'high',
          confidence: 0.98,
          description: `Target ${normalizedUrl} served over HTTPS lacks the Strict-Transport-Security header, leaving connections vulnerable to SSL stripping attacks.`,
          location: { file: 'HTTP Response Headers', endpoint: normalizedUrl },
          suggestedFix: {
            type: 'logic_patch',
            explanation: 'Add HSTS response header in web server configuration.',
            patch: 'Strict-Transport-Security: max-age=31536000; includeSubDomains; preload',
          },
          reproduction: {
            steps: [`1. Send GET request to ${normalizedUrl}`, `2. Inspect HTTP response headers`],
            curlCommand: `curl -I ${normalizedUrl}`,
          },
        });
      }

      if (!resHeadersObj['content-security-policy']) {
        findings.push({
          title: 'Missing Content-Security-Policy (CSP)',
          category: 'security',
          severity: 'high',
          confidence: 0.98,
          description: `Target ${normalizedUrl} lacks Content-Security-Policy header, exposing users to Cross-Site Scripting (XSS) and unauthorized resource injection.`,
          location: { file: 'HTTP Response Headers', endpoint: normalizedUrl },
          suggestedFix: {
            type: 'logic_patch',
            explanation: 'Configure restrictive CSP header.',
            patch: "Content-Security-Policy: default-src 'self'; script-src 'self';",
          },
          reproduction: {
            steps: [`1. Send GET request to ${normalizedUrl}`, `2. Verify missing CSP header`],
            curlCommand: `curl -I ${normalizedUrl}`,
          },
        });
      }

      if (!resHeadersObj['x-frame-options'] && !resHeadersObj['content-security-policy']?.includes('frame-ancestors')) {
        findings.push({
          title: 'Clickjacking Risk: Missing X-Frame-Options',
          category: 'security',
          severity: 'medium',
          confidence: 0.95,
          description: `Target ${normalizedUrl} permits unrestricted iframe embedding, enabling clickjacking attacks.`,
          location: { file: 'HTTP Response Headers', endpoint: normalizedUrl },
          reproduction: {
            steps: [`1. Create HTML page with <iframe src="${normalizedUrl}">`, `2. Load page in browser`],
          },
        });
      }

      if (resHeadersObj['access-control-allow-origin'] === '*') {
        findings.push({
          title: 'Permissive CORS: Access-Control-Allow-Origin Wildcard (*)',
          category: 'security',
          severity: 'high',
          confidence: 0.99,
          description: `Target returns Access-Control-Allow-Origin: *. Any third-party site can make authenticated cross-origin API requests.`,
          location: { file: 'HTTP Response Headers', endpoint: normalizedUrl },
          reproduction: {
            steps: [`1. Send fetch request with Origin: https://evil.example`, `2. Observe wildcard CORS header response`],
            curlCommand: `curl -H "Origin: https://attacker.com" -I ${normalizedUrl}`,
          },
        });
      }

      return {
        status: 'completed',
        progressMessage: `HTTP Probe succeeded (${res.status} ${res.statusText}, ${latencyMs}ms latency). Identified ${findings.length} real policy findings.`,
        durationSeconds,
        findings,
        evidence: evidenceList,
      };
    } catch (err: any) {
      const durationSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      const errReason = String(err.cause || err.message || err);

      evidenceList.push({
        id: `ev-api-err-${Date.now()}`,
        type: 'log',
        title: 'Connection Error Log',
        content: `Failed to connect to ${normalizedUrl}\nError: ${errReason}`,
        timestamp: new Date().toISOString(),
      });

      return {
        status: 'target_unreachable',
        progressMessage: `TARGET UNREACHABLE: HTTP connection failed to ${normalizedUrl}`,
        durationSeconds,
        findings: [
          {
            title: 'TARGET_UNREACHABLE: HTTP Endpoint Connectivity Failure',
            description: `API Engine could not establish TCP/HTTP connection to target URL: ${normalizedUrl}. Error: ${errReason}`,
            severity: 'critical',
            confidence: 1.0,
            category: 'api',
            location: { file: normalizedUrl, component: 'Network Ingress' },
            reproduction: {
              steps: [`1. Attempt HTTP GET request to ${normalizedUrl}`, `2. Observe connection timeout or socket error`],
              curlCommand: `curl -v ${normalizedUrl}`,
            },
            evidence: evidenceList,
          },
        ],
        evidence: evidenceList,
        error: errReason,
      };
    }
  }

  async cancel(executionId: string): Promise<void> {}

  async collectEvidence(executionId: string): Promise<Evidence[]> {
    return [];
  }
}
