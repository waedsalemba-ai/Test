import { chromium, Page, Browser } from 'playwright';

export interface PlaywrightResult {
  status: 'passed' | 'failed' | 'error';
  stdout: string[];
  stderr: string[];
  screenshotBase64?: string;
  error?: string;
  executionTimeMs: number;
  requestedUrl?: string;
  finalUrl?: string;
  statusCode?: number;
  title?: string;
}

export async function runPlaywrightTest(url: string, testCode: string): Promise<PlaywrightResult> {
  const startTime = Date.now();
  const stdout: string[] = [];
  const stderr: string[] = [];
  let browser: Browser | null = null;
  let result: PlaywrightResult = {
    status: 'error',
    stdout,
    stderr,
    executionTimeMs: 0,
    requestedUrl: url,
  };

  console.log(`[PLAYWRIGHT] Target URL: ${url}`);
  stdout.push(`[PLAYWRIGHT] Validating target URL: ${url}`);

  if (!url || typeof url !== 'string' || !url.trim()) {
    const errMsg = 'PLAYWRIGHT_TARGET_URL_MISSING: Invalid or empty target URL provided';
    stderr.push(errMsg);
    result.error = errMsg;
    return result;
  }

  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    page.on('console', msg => {
      stdout.push(`[browser ${msg.type()}] ${msg.text()}`);
    });

    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    
    result.finalUrl = page.url();
    result.statusCode = response?.status();
    stdout.push(`[PLAYWRIGHT] Navigation completed. Requested: ${url} | Final: ${result.finalUrl} | Status: ${result.statusCode || 'N/A'}`);

    const title = await page.title();
    result.title = title;
    stdout.push(`[PLAYWRIGHT] Page title: "${title}"`);

    const screenshot = await page.screenshot({ type: 'jpeg', quality: 50 });
    result.screenshotBase64 = screenshot.toString('base64');

    result.status = 'passed';
  } catch (error: any) {
    const errMsg = error.message || String(error);
    stderr.push(errMsg);
    result.error = errMsg;
    result.status = 'error';
    stdout.push(`[PLAYWRIGHT] Execution failed for ${url}: ${errMsg}`);
  } finally {
    if (browser) {
      await browser.close();
    }
    result.executionTimeMs = Date.now() - startTime;
  }

  return result;
}
