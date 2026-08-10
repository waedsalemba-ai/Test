import { db } from '../db/index.js';
import { targets, scans, bugs, agentLogs } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { Target, Scan, Bug, EngineName, BugSeverity, TargetType, EngineResult } from '../types.js';
import { getGeminiClient, generateContentWithRetry } from '../lib/gemini.js';
import { getEngine, ExecutionContext, EngineFinding, Evidence } from '../engines/index.js';

export async function fetchRealTargetData(targetUrl: string) {
  try {
    let url = targetUrl.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    const res = await fetch(url, { headers: { 'User-Agent': 'Omnitest-Probe/1.0' } });
    const text = await res.text();
    const headers: Record<string, string> = {};
    res.headers.forEach((v, k) => {
      headers[k.toLowerCase()] = v;
    });
    return { status: res.status, headers, bodySample: text.slice(0, 3000) };
  } catch (err) {
    return { status: 0, headers: {}, bodySample: '' };
  }
}

export async function runRealGeminiScan(
  target: Target,
  scan: Scan,
  targetUrl: string,
  engineResultsSummary: string
): Promise<Partial<Bug>[]> {
  const ai = getGeminiClient();
  if (!ai) return [];

  try {
    const prompt = `You are Omnitest Multi-Engine Vulnerability & QA Analyzer.
Perform a technical correlation and analysis on the REAL target application execution context below.

TARGET SNAPSHOT DATA:
- Name: ${scan.targetNameSnapshot || target.name}
- Type: ${scan.targetTypeSnapshot || target.type}
- Snapshot URL: ${targetUrl || 'N/A'}
- Environment: ${scan.environment || target.environment || 'production'}
- Engine Execution Summary:
${engineResultsSummary}

Examine this actual target execution for functional defects, security vulnerabilities, API compliance issues, secret leaks, and performance bottlenecks across the requested engines.
Return a JSON object with key "bugs" containing an array of bug objects. If no bugs are found, return {"bugs": []}. Format:
{
  "bugs": [
    {
      "title": "Clear concise bug title",
      "category": "security" | "api" | "e2e" | "secret_detection" | "performance" | "static_analysis",
      "severity": "critical" | "high" | "medium" | "low",
      "confidence": 0.92,
      "description": "Technical analysis detailing why this defect exists in the target snapshot",
      "location": {
        "file": "http-headers or src/route.ts",
        "line": 1,
        "component": "API Gateway or Frontend Controller"
      },
      "reproductionSteps": [
        "1. Send HTTP request to snapshot URL",
        "2. Observe anomaly..."
      ],
      "suggestedFix": {
        "type": "logic_patch",
        "explanation": "Fix explanation",
        "patch": "--- a/server.ts\\n+++ b/server.ts\\n@@ -1,3 +1,3 @@\\n- legacy\\n+ fixed"
      }
    }
  ]
}`;

    const response = await generateContentWithRetry(ai, {
      model: 'gemini-flash-latest',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    if (Array.isArray(parsed.bugs)) {
      return parsed.bugs;
    }
  } catch (err) {
    console.log('[AI SCANNER] AI correlation skipped:', (err as any)?.message || String(err));
  }
  return [];
}

export async function executeAsyncScan(scanId: string) {
  const [scan] = await db.select().from(scans).where(eq(scans.id, scanId));
  if (!scan) return;

  const [target] = await db.select().from(targets).where(eq(targets.id, scan.targetId as string));
  if (!target) return;

  // Resolve immutable scan snapshot URL & target metadata
  const targetUrlSnapshot =
    scan.targetUrlSnapshot ||
    (scan.config as any)?.targetUrl ||
    target.url ||
    '';
  const targetNameSnapshot = scan.targetNameSnapshot || target.name;
  const targetTypeSnapshot = (scan.targetTypeSnapshot || target.type) as TargetType;
  const environment = scan.environment || target.environment || 'production';

  console.log(
    `[SCAN WORKER EXECUTING SNAPSHOT] Scan ID: ${scan.id} | Target ID: ${target.id} | Target Name Snapshot: ${targetNameSnapshot} | Snapshot URL: ${targetUrlSnapshot || 'N/A'}`
  );

  // Validate URL requirement
  if (targetTypeSnapshot === 'url' && !targetUrlSnapshot) {
    console.error(`[SCAN EXECUTION ERROR] Scan ${scan.id} has type 'url' but no snapshot URL configured.`);
    await db
      .update(scans)
      .set({
        status: 'failed',
        progress: 100,
        completedAt: new Date().toISOString(),
        summary: { critical: 1, high: 0, medium: 0, low: 0, info: 0, total: 1 },
      })
      .where(eq(scans.id, scanId));
    return;
  }

  await db.insert(agentLogs).values({
    id: `log-${Date.now()}-init`,
    agentName: 'Exploration Agent',
    actionType: 'navigate',
    timestamp: new Date().toISOString(),
    details: `Initiated test execution against snapshot URL: ${targetUrlSnapshot || 'Internal Target'}`,
    status: 'info',
  });

  const execContext: ExecutionContext = {
    scanId: scan.id,
    targetId: target.id,
    targetUrlSnapshot,
    targetNameSnapshot,
    targetTypeSnapshot,
    environment,
    authorization: target.authorization || undefined,
    config: scan.config as Record<string, any>,
    startedAt: scan.startedAt,
  };

  const requestedEngines: EngineName[] = (scan.config as any)?.engines || ['api', 'security'];
  const compiledEngineResults: EngineResult[] = [];
  const aggregatedFindings: Bug[] = [];
  let summaryTextForAi = '';

  for (let i = 0; i < requestedEngines.length; i++) {
    const engineName = requestedEngines[i];
    const engineInstance = getEngine(engineName);

    const currentProgress = 10 + Math.round(((i + 0.1) / requestedEngines.length) * 75);

    // Build real-time preview of engine status for database update
    const engineResultsPreview: EngineResult[] = requestedEngines.map((e, idx) => {
      const existing = compiledEngineResults.find((r) => r.engineName === e);
      if (existing) return existing;
      if (e === engineName) {
        return {
          id: `er-${scan.id}-${e}`,
          scanId: scan.id,
          engineName: e,
          status: 'running',
          durationSeconds: 0,
          findingsCount: 0,
          progressMessage: `Executing active ${getEngine(e)?.displayName || e} probe against ${targetUrlSnapshot || 'target'}...`,
          startedAt: new Date().toISOString(),
        };
      }
      return {
        id: `er-${scan.id}-${e}`,
        scanId: scan.id,
        engineName: e,
        status: 'queued',
        durationSeconds: 0,
        findingsCount: 0,
        progressMessage: 'Queued in pipeline',
      };
    });

    await db
      .update(scans)
      .set({ progress: currentProgress, engineResults: engineResultsPreview })
      .where(eq(scans.id, scanId));

    if (!engineInstance) {
      console.warn(`[ENGINE REGISTRY] Engine "${engineName}" not registered.`);
      compiledEngineResults.push({
        id: `er-${scan.id}-${engineName}`,
        scanId: scan.id,
        engineName,
        status: 'engine_unavailable',
        durationSeconds: 0,
        findingsCount: 0,
        progressMessage: `ENGINE UNAVAILABLE: Test engine "${engineName}" is not configured for this environment.`,
        completedAt: new Date().toISOString(),
      });
      continue;
    }

    console.log(`[WORKER RUNNING ENGINE] Executing ${engineInstance.displayName} (${engineName})`);
    const validation = await engineInstance.validate(scan.config as Record<string, any>);

    if (!validation.valid) {
      compiledEngineResults.push({
        id: `er-${scan.id}-${engineName}`,
        scanId: scan.id,
        engineName,
        status: 'not_executed',
        durationSeconds: 0,
        findingsCount: 0,
        progressMessage: `NOT EXECUTED: ${validation.reason || 'Configuration validation failed'}`,
        completedAt: new Date().toISOString(),
      });
      continue;
    }

    try {
      const result = await engineInstance.execute(execContext);

      compiledEngineResults.push({
        id: `er-${scan.id}-${engineName}`,
        scanId: scan.id,
        engineName,
        status: result.status,
        durationSeconds: result.durationSeconds,
        findingsCount: result.findings.length,
        progressMessage: result.progressMessage,
        startedAt: scan.startedAt,
        completedAt: new Date().toISOString(),
        evidence: result.evidence,
      });

      summaryTextForAi += `- Engine ${engineName}: Status=${result.status}, Findings=${result.findings.length}, Msg=${result.progressMessage}\n`;

      // Convert EngineFinding to Bug database entity
      const newEngineBugs: Bug[] = [];
      result.findings.forEach((finding, idx) => {
        const bugIdStr = `BUG-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        const bugObj = {
          id: `bug-real-${Date.now()}-${engineName}-${idx}`,
          bugId: bugIdStr,
          scanId: scan.id,
          targetId: target.id,
          severity: finding.severity,
          confidence: finding.confidence,
          title: finding.title,
          description: finding.description,
          category: finding.category,
          affectedLayers: [engineName as any, 'api'],
          discoveredBy: {
            engine: engineName,
            inputType: targetTypeSnapshot,
            timestamp: new Date().toISOString(),
          },
          location: finding.location || {
            file: targetUrlSnapshot || 'Target Application',
            component: engineInstance.displayName,
          },
          exploitability: {
            authRequired: !!target.authorization,
            complexity: 'low',
            impact: finding.description,
          },
          reproduction: finding.reproduction || {
            steps: [`1. Execute ${engineInstance.displayName} against ${targetUrlSnapshot}`],
            curlCommand: `curl -v ${targetUrlSnapshot}`,
          },
          suggestedFix: finding.suggestedFix || {
            type: 'logic_patch',
            explanation: 'Address root cause identified by automated test engine.',
          },
          correlatedFindings: [
            {
              engine: engineName,
              location: targetUrlSnapshot || 'Target',
              finding: finding.title,
              confidence: finding.confidence,
            },
          ],
          status: 'open',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        } as Bug;

        aggregatedFindings.push(bugObj);
        newEngineBugs.push(bugObj);
      });

      if (newEngineBugs.length > 0) {
        await db.insert(bugs).values(newEngineBugs as any);
      }

      await db.insert(agentLogs).values({
        id: `log-${Date.now()}-${engineName}`,
        agentName: engineInstance.displayName,
        actionType: 'test_engine_run',
        timestamp: new Date().toISOString(),
        details: `Engine ${engineName} completed with status "${result.status}". Generated ${result.findings.length} findings.`,
        status: result.status === 'completed' ? 'success' : 'info',
      });
    } catch (err: any) {
      console.error(`[ENGINE ERROR] Execution error in engine "${engineName}":`, err);
      compiledEngineResults.push({
        id: `er-${scan.id}-${engineName}`,
        scanId: scan.id,
        engineName,
        status: 'execution_error',
        durationSeconds: 1,
        findingsCount: 0,
        progressMessage: `EXECUTION ERROR: ${err.message || String(err)}`,
        completedAt: new Date().toISOString(),
      });
    }

    const completedProgress = 10 + Math.round(((i + 1) / requestedEngines.length) * 75);
    await db
      .update(scans)
      .set({ progress: completedProgress, engineResults: compiledEngineResults })
      .where(eq(scans.id, scanId));
  }

  // Attempt optional Gemini AI findings correlation on top of real engine execution
  const aiBugs = await runRealGeminiScan(target as Target, scan as any as Scan, targetUrlSnapshot, summaryTextForAi);
  const newAiBugs: Bug[] = [];
  aiBugs.forEach((gb, idx) => {
    const bugIdStr = `BUG-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const categoryName = (gb.category as string) || 'security';
    const affectedEngine: EngineName =
      categoryName === 'api' ? 'api' : categoryName === 'performance' ? 'performance' : categoryName === 'secret_detection' ? 'secret_detection' : categoryName === 'static_analysis' ? 'static_analysis' : 'security';

    const aiBugObj = {
      id: `bug-ai-${Date.now()}-${idx}`,
      bugId: bugIdStr,
      scanId: scan.id,
      targetId: target.id,
      severity: (gb.severity as BugSeverity) || 'medium',
      confidence: gb.confidence || 0.9,
      title: gb.title || 'AI Correlation Defect',
      description: gb.description || 'Target analysis identified structural or functional deficiency.',
      category: categoryName,
      affectedLayers: Array.from(new Set([categoryName as any, 'api'])),
      discoveredBy: {
        engine: affectedEngine,
        inputType: targetTypeSnapshot,
        timestamp: new Date().toISOString(),
      },
      location: gb.location || {
        file: targetUrlSnapshot || 'index.html',
        component: 'Target Application Handler',
      },
      exploitability: gb.exploitability || {
        authRequired: false,
        complexity: 'low',
        impact: 'Target vulnerability',
      },
      reproduction: {
        steps: (gb as any).reproductionSteps || (gb.reproduction?.steps) || [`1. Access ${targetUrlSnapshot}`, `2. Inspect endpoint`],
        curlCommand: gb.reproduction?.curlCommand || `curl -v ${targetUrlSnapshot}`,
      },
      suggestedFix: gb.suggestedFix || {
        type: 'logic_patch',
        explanation: 'Apply security boundary validation and sanitization',
      },
      correlatedFindings: [
        {
          engine: affectedEngine,
          location: targetUrlSnapshot || 'Target Application',
          finding: gb.title || 'Target Finding',
          confidence: gb.confidence || 0.9,
        },
      ],
      status: 'open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as Bug;

    aggregatedFindings.push(aiBugObj);
    newAiBugs.push(aiBugObj);
  });

  if (newAiBugs.length > 0) {
    await db.insert(bugs).values(newAiBugs as any);
  }

  const critCount = aggregatedFindings.filter((b) => b.severity === 'critical').length;
  const highCount = aggregatedFindings.filter((b) => b.severity === 'high').length;
  const medCount = aggregatedFindings.filter((b) => b.severity === 'medium').length;
  const lowCount = aggregatedFindings.filter((b) => b.severity === 'low').length;

  const finalSummary = {
    critical: critCount,
    high: highCount,
    medium: medCount,
    low: lowCount,
    info: 0,
    total: aggregatedFindings.length,
  };

  const hasUnreachable = compiledEngineResults.some((er) => er.status === 'target_unreachable');
  const allFailedOrUnreachable = compiledEngineResults.every(
    (er) => er.status === 'failed' || er.status === 'target_unreachable' || er.status === 'execution_error'
  );

  const finalScanStatus = allFailedOrUnreachable ? 'failed' : 'completed';

  await db
    .update(scans)
    .set({
      progress: 100,
      status: finalScanStatus,
      completedAt: new Date().toISOString(),
      summary: finalSummary,
      engineResults: compiledEngineResults,
    })
    .where(eq(scans.id, scanId));

  const currentBugsCount = (target.activeBugsCount as Record<string, number>) || { critical: 0, high: 0, medium: 0, low: 0 };
  await db
    .update(targets)
    .set({
      lastScanStatus: finalScanStatus,
      activeBugsCount: {
        critical: currentBugsCount.critical + critCount,
        high: currentBugsCount.high + highCount,
        medium: currentBugsCount.medium + medCount,
        low: currentBugsCount.low + lowCount,
      },
    })
    .where(eq(targets.id, target.id));

  await db.insert(agentLogs).values({
    id: `log-${Date.now()}-done`,
    agentName: 'Remediation Agent',
    actionType: 'correlate',
    timestamp: new Date().toISOString(),
    details: `Multi-engine scan ${scan.id} completed for ${targetNameSnapshot} (${targetUrlSnapshot}). Executed ${compiledEngineResults.length} engines. Generated ${aggregatedFindings.length} truthful findings. Status: ${finalScanStatus}.`,
    status: finalScanStatus === 'completed' ? 'success' : 'error',
  });
}
