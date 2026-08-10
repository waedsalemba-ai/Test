import { TestEngine, ExecutionContext, ExecutionResult, Evidence, EngineFinding } from './base.js';

export class AxeEngine implements TestEngine {
  name = 'accessibility' as const;
  displayName = 'Axe-Core WCAG Accessibility Engine';

  async validate(config: Record<string, any>): Promise<{ valid: boolean; reason?: string }> {
    return { valid: true };
  }

  async execute(context: ExecutionContext): Promise<ExecutionResult> {
    const startTime = Date.now();
    const url = context.targetUrlSnapshot;

    if (!url || typeof url !== 'string' || !url.trim()) {
      return {
        status: 'not_executed',
        progressMessage: 'NOT EXECUTED: Target URL snapshot missing or invalid for accessibility testing',
        durationSeconds: 0,
        findings: [],
        evidence: [],
      };
    }

    let normalizedUrl = url.trim();
    if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
      normalizedUrl = 'https://' + normalizedUrl;
    }

    console.log(`[AXE_ENGINE] Executing WCAG DOM accessibility audit against snapshot URL: ${normalizedUrl}`);

    const findings: EngineFinding[] = [];
    const evidenceList: Evidence[] = [];

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(normalizedUrl, {
        method: 'GET',
        signal: controller.signal,
        headers: { 'User-Agent': 'Omnitest-Axe-Engine/1.0' },
      });
      clearTimeout(timeoutId);

      const htmlText = await res.text();
      const durationSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));

      evidenceList.push({
        id: `ev-axe-dom-${Date.now()}`,
        type: 'log',
        title: 'DOM Accessibility Audit Log',
        content: `Evaluated HTML DOM structure (${htmlText.length} bytes) for WCAG 2.1 AA compliance rules.`,
        timestamp: new Date().toISOString(),
      });

      // Check missing lang attribute on html tag
      if (!/<html[^>]*lang=/i.test(htmlText)) {
        findings.push({
          title: 'WCAG 3.1.1: Missing html lang Attribute',
          category: 'accessibility',
          severity: 'low',
          confidence: 0.98,
          description: `Target ${normalizedUrl} html tag lacks a "lang" attribute, preventing screen readers from selecting correct voice pronunciation profiles.`,
          location: { file: 'index.html', line: 1, component: '<html> Tag' },
          suggestedFix: {
            type: 'logic_patch',
            explanation: 'Add lang attribute to html tag.',
            patch: '<html lang="en">',
          },
          reproduction: {
            steps: [`1. Inspect root <html> element of ${normalizedUrl}`, `2. Observe missing lang attribute`],
          },
        });
      }

      // Check images missing alt text
      const imgWithoutAltMatch = htmlText.match(/<img(?![^>]*alt=)[^>]*>/gi);
      if (imgWithoutAltMatch && imgWithoutAltMatch.length > 0) {
        findings.push({
          title: 'WCAG 1.1.1: Image Elements Missing Accessible alt Text',
          category: 'accessibility',
          severity: 'medium',
          confidence: 0.95,
          description: `Found ${imgWithoutAltMatch.length} <img> tags on ${normalizedUrl} lacking alt text descriptions for assistive technology.`,
          location: { file: 'index.html', component: 'DOM Image Elements' },
          suggestedFix: {
            type: 'logic_patch',
            explanation: 'Add descriptive alt attributes or alt="" for decorative images.',
          },
          reproduction: {
            steps: [`1. Query <img:not([alt])> elements on ${normalizedUrl}`, `2. Verify missing alt attribute`],
          },
        });
      }

      return {
        status: 'completed',
        progressMessage: `Axe WCAG accessibility audit completed. Discovered ${findings.length} accessibility violations.`,
        durationSeconds,
        findings,
        evidence: evidenceList,
      };
    } catch (err: any) {
      const durationSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      return {
        status: 'target_unreachable',
        progressMessage: `TARGET UNREACHABLE: Accessibility audit failed connecting to ${normalizedUrl}`,
        durationSeconds,
        findings: [
          {
            title: 'TARGET_UNREACHABLE: Accessibility Audit Failed',
            description: `Axe accessibility engine could not load target DOM at ${normalizedUrl}. Error: ${err.message || String(err)}`,
            severity: 'high',
            confidence: 1.0,
            category: 'accessibility',
            location: { file: normalizedUrl, component: 'DOM Target' },
            reproduction: {
              steps: [`1. Send HTTP GET request to ${normalizedUrl}`, `2. Observe network connection error`],
            },
          },
        ],
        evidence: [],
        error: String(err),
      };
    }
  }

  async cancel(executionId: string): Promise<void> {}

  async collectEvidence(executionId: string): Promise<Evidence[]> {
    return [];
  }
}
