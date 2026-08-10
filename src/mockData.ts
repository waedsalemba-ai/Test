import { Target, Scan, Bug, TestItem, MultiModalAssertion, PlatformMetrics, BugCorrelation, AgentActionLog } from './types';

export const INITIAL_METRICS: PlatformMetrics = {
  totalScans: 142,
  totalBugsDiscovered: 489,
  correlatedInsightsCount: 128,
  prsGenerated: 94,
  avgCiTimeSavedPercent: 74.2,
  overallTestDebtIndex: 32.5,
  activeAgents: 6,
};

export const INITIAL_TARGETS: Target[] = [
  {
    id: 'target-001',
    name: 'OmniStore E-Commerce Live Portal',
    type: 'url',
    url: 'https://demo-ecommerce.app',
    techStack: {
      frontend: ['React 19', 'Next.js 15', 'Tailwind CSS'],
      backend: ['Node.js Express', 'TypeScript', 'Prisma ORM'],
      database: ['PostgreSQL', 'Redis Cache'],
      infrastructure: ['Docker', 'Kubernetes', 'Cloud Run'],
      apiStyle: ['REST', 'GraphQL'],
    },
    createdAt: '2026-08-01T10:00:00Z',
    updatedAt: '2026-08-08T04:30:00Z',
    lastScanStatus: 'completed',
    activeBugsCount: { critical: 2, high: 4, medium: 7, low: 11 },
  },
  {
    id: 'target-002',
    name: 'Fintech Mobile Wallet Application',
    type: 'app_binary',
    storagePath: 'builds/finwallet-v3.2.0.apk',
    techStack: {
      frontend: ['React Native', 'Expo'],
      backend: ['Go Fiber', 'gRPC Services'],
      database: ['MongoDB Cloud', 'DynamoDB'],
      infrastructure: ['AWS EKS', 'HashiCorp Vault'],
      mobile: ['Android Native Java/Kotlin', 'Frida Instrumentation'],
      apiStyle: ['gRPC', 'REST'],
    },
    createdAt: '2026-08-03T14:20:00Z',
    updatedAt: '2026-08-07T18:15:00Z',
    lastScanStatus: 'completed',
    activeBugsCount: { critical: 1, high: 3, medium: 5, low: 8 },
  },
  {
    id: 'target-003',
    name: 'Core Payment Gateway Microservices',
    type: 'source_archive',
    storagePath: 'archives/payments-core-v1.4.2.zip',
    techStack: {
      backend: ['Java 21 Spring Boot', 'Python FastAPI'],
      database: ['PostgreSQL Cloud SQL'],
      infrastructure: ['Docker OCI', 'Terraform'],
      apiStyle: ['REST', 'tRPC'],
    },
    createdAt: '2026-08-05T08:00:00Z',
    updatedAt: '2026-08-08T02:00:00Z',
    lastScanStatus: 'completed',
    activeBugsCount: { critical: 3, high: 2, medium: 4, low: 6 },
  },
  {
    id: 'target-004',
    name: 'Auth Proxy Container Image',
    type: 'container',
    storagePath: 'ghcr.io/omni-sec/auth-proxy:v2.1.0',
    techStack: {
      backend: ['Rust', 'Actix Web'],
      infrastructure: ['Docker OCI', 'Istio Mesh'],
      apiStyle: ['REST', 'gRPC'],
    },
    createdAt: '2026-08-06T11:45:00Z',
    updatedAt: '2026-08-08T05:00:00Z',
    lastScanStatus: 'completed',
    activeBugsCount: { critical: 0, high: 1, medium: 3, low: 4 },
  },
];

export const INITIAL_BUGS: Bug[] = [
  {
    id: 'bug-101',
    bugId: 'BUG-2026-0847',
    scanId: 'scan-001',
    targetId: 'target-001',
    severity: 'critical',
    confidence: 0.98,
    title: 'SQL Injection Vulnerability in /api/orders/search',
    category: 'sql_injection',
    description:
      'Unsanitized user input passed directly into raw string SQL query interpolation allows full database table extraction and remote record modification without authorization.',
    affectedLayers: ['api', 'security', 'static_analysis'],
    discoveredBy: {
      engine: 'security',
      inputType: 'url',
      timestamp: '2026-08-08T04:12:00Z',
    },
    location: {
      file: 'src/api/orders.js',
      line: 89,
      column: 14,
      endpoint: 'POST /api/orders/search',
      component: 'OrdersSearchHandler',
    },
    exploitability: {
      authRequired: false,
      complexity: 'low',
      impact: 'Full database read/write access via unescaped string parameter',
    },
    reproduction: {
      steps: [
        'Send HTTP POST request to /api/orders/search',
        'Set payload body query parameter to "\' OR 1=1 UNION SELECT username, password_hash FROM users--"',
        'Observe HTTP 200 response containing dump of sensitive database credentials',
      ],
      curlCommand: `curl -X POST https://demo-ecommerce.app/api/orders/search \\
  -H "Content-Type: application/json" \\
  -d '{"query": "' OR 1=1 UNION SELECT id, password_hash FROM users--"}'`,
      payloadSnippet: `SELECT * FROM orders WHERE order_number = '${'user_input'}'`,
    },
    suggestedFix: {
      type: 'parameterized_query',
      explanation:
        'Replace direct string concatenation in SQL queries with parameterized prepared statements or ORM binding.',
      patch: `--- a/src/api/orders.js
+++ b/src/api/orders.js
@@ -87,5 +87,5 @@ export async function searchOrders(req, res) {
   const { query } = req.body;
-  const result = await db.query(\`SELECT * FROM orders WHERE order_number = '\${query}'\`);
+  const result = await db.query('SELECT * FROM orders WHERE order_number = $1', [query]);
   return res.json(result.rows);
 }`,
      prUrl: 'https://github.com/omni-corp/ecommerce-web/pull/442',
      prStatus: 'opened',
    },
    correlatedFindings: [
      {
        engine: 'static_analysis',
        location: 'src/api/orders.js:89',
        finding: 'Raw SQL string interpolation detected by Semgrep engine',
        confidence: 0.99,
      },
      {
        engine: 'e2e',
        location: 'Checkout Page -> Search Input',
        finding: 'E2E test suite triggered database error output on quote characters',
        confidence: 0.92,
      },
      {
        engine: 'secret_detection',
        location: 'config/db.env',
        finding: 'DB credentials matched active database instance',
        confidence: 0.95,
      },
    ],
    status: 'open',
    createdAt: '2026-08-08T04:12:00Z',
    updatedAt: '2026-08-08T04:15:00Z',
  },
  {
    id: 'bug-102',
    bugId: 'BUG-2026-0848',
    scanId: 'scan-001',
    targetId: 'target-001',
    severity: 'high',
    confidence: 0.94,
    title: 'E2E Checkout Crash via API 500 Contract Drift',
    category: 'contract_drift',
    description:
      'The E2E checkout journey fails abruptly during payment confirmation because API v2 returns status status integer field as a nested string object, causing client JS runtime exception.',
    affectedLayers: ['e2e', 'api', 'visual'],
    discoveredBy: {
      engine: 'e2e',
      inputType: 'url',
      timestamp: '2026-08-08T04:18:00Z',
    },
    location: {
      file: 'src/components/CheckoutForm.tsx',
      line: 142,
      endpoint: 'POST /api/v2/checkout/confirm',
      component: 'CheckoutForm',
    },
    exploitability: {
      authRequired: true,
      complexity: 'medium',
      impact: 'Prevents 100% of customers from completing purchase on web portal',
    },
    reproduction: {
      steps: [
        'Add items to shopping cart',
        'Navigate to Checkout form',
        'Fill credit card details and click Submit Payment',
        'Uncaught TypeError in console: response.data.status.toLowerCase is not a function',
      ],
      curlCommand: `curl -X POST https://demo-ecommerce.app/api/v2/checkout/confirm \\
  -H "Authorization: Bearer test_token" \\
  -d '{"cartId": "cart_881", "paymentMethod": "card"}'`,
    },
    suggestedFix: {
      type: 'logic_patch',
      explanation:
        'Add contract validation or type casting on payment response payload to gracefully handle both legacy string and object status response shapes.',
      patch: `--- a/src/components/CheckoutForm.tsx
+++ b/src/components/CheckoutForm.tsx
@@ -140,3 +140,3 @@ const handlePayment = async () => {
   const res = await api.post('/api/v2/checkout/confirm', payload);
-  const statusCode = res.data.status.toLowerCase();
+  const statusCode = (typeof res.data.status === 'string' ? res.data.status : res.data.status?.code || '').toLowerCase();
   if (statusCode === 'success') setPaid(true);`,
      prUrl: null,
      prStatus: 'none',
    },
    correlatedFindings: [
      {
        engine: 'api',
        location: 'POST /api/v2/checkout/confirm',
        finding: 'Schema contract validation failed: expected string, received { code: "SUCCESS" }',
        confidence: 0.97,
      },
      {
        engine: 'visual_regression',
        location: 'Checkout Modal',
        finding: 'UI frozen in loading spinner state during checkout simulation',
        confidence: 0.91,
      },
    ],
    status: 'open',
    createdAt: '2026-08-08T04:18:00Z',
    updatedAt: '2026-08-08T04:20:00Z',
  },
  {
    id: 'bug-103',
    bugId: 'BUG-2026-0849',
    scanId: 'scan-002',
    targetId: 'target-002',
    severity: 'critical',
    confidence: 0.99,
    title: 'Hardcoded Active Stripe Production API Key in Mobile Binary',
    category: 'hardcoded_secret',
    description:
      'Live secret API key `sk_live_994827...` decompiled from mobile DEX strings table without obfuscation. Live validation confirmed key holds active write permissions.',
    affectedLayers: ['security', 'secret', 'static_analysis'],
    discoveredBy: {
      engine: 'secret_detection',
      inputType: 'app_binary',
      timestamp: '2026-08-07T18:05:00Z',
    },
    location: {
      file: 'smali/com/finwallet/services/PaymentClient.smali',
      line: 45,
    },
    exploitability: {
      authRequired: false,
      complexity: 'low',
      impact: 'Attacker can extract binary, extract Stripe live key, and initiate unauthorized chargebacks or drains',
    },
    reproduction: {
      steps: [
        'Decompile APK using apktool / jadx-gui',
        'Grep strings table for "sk_live_"',
        'Extract raw secret key from smali file',
      ],
      curlCommand: `curl https://api.stripe.com/v1/balance -u sk_live_9948271048290182:`,
    },
    suggestedFix: {
      type: 'auth_check',
      explanation:
        'Move Stripe payment intent creation entirely server-side. Remove all secret API keys from mobile binary payload.',
      patch: `--- a/com/finwallet/services/PaymentClient.kt
+++ b/com/finwallet/services/PaymentClient.kt
@@ -12,2 +12,2 @@ class PaymentClient {
-    private val stripeSecret = "sk_live_9948271048290182"
+    // Secret key removed from client payload. Payment intents generated via backend token.`,
      prUrl: 'https://github.com/finwallet-org/mobile-android/pull/108',
      prStatus: 'opened',
    },
    correlatedFindings: [
      {
        engine: 'mobile',
        location: 'APK Manifest / Strings',
        finding: 'Sensitive string scanner flagged active live Stripe payment API key',
        confidence: 0.99,
      },
    ],
    status: 'open',
    createdAt: '2026-08-07T18:05:00Z',
    updatedAt: '2026-08-07T18:10:00Z',
  },
  {
    id: 'bug-104',
    bugId: 'BUG-2026-0850',
    scanId: 'scan-001',
    targetId: 'target-001',
    severity: 'medium',
    confidence: 0.89,
    title: 'High Latency Spike (>5.2s) in Order Search under 100 RPS Load',
    category: 'performance_degradation',
    description:
      'Performance load test under 100 concurrent virtual users triggered severe latency spikes due to missing database index on orders.customer_id column.',
    affectedLayers: ['performance', 'api', 'static_analysis'],
    discoveredBy: {
      engine: 'performance',
      inputType: 'url',
      timestamp: '2026-08-08T04:25:00Z',
    },
    location: {
      endpoint: 'GET /api/v1/orders/history',
      file: 'db/migrations/20260101_orders.sql',
    },
    exploitability: {
      authRequired: true,
      complexity: 'low',
      impact: 'Application degradation under moderate traffic peak',
    },
    reproduction: {
      steps: [
        'Run k6 performance load test script with 100 VUs',
        'Target endpoint GET /api/v1/orders/history',
        'Observe p95 latency rise from 120ms to 5,420ms',
      ],
      curlCommand: 'k6 run --vus 100 --duration 30s performance_test.js',
    },
    suggestedFix: {
      type: 'logic_patch',
      explanation: 'Add index on customer_id and created_at columns in PostgreSQL database migration.',
      patch: `--- a/db/migrations/20260808_add_orders_idx.sql
+++ b/db/migrations/20260808_add_orders_idx.sql
@@ +1,2 @@
+CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_customer_created 
+ON orders (customer_id, created_at DESC);`,
      prUrl: null,
      prStatus: 'none',
    },
    correlatedFindings: [
      {
        engine: 'static_analysis',
        location: 'src/db/queries.ts:42',
        finding: 'Sequential scan query detected on unindexed foreign key column',
        confidence: 0.94,
      },
    ],
    status: 'open',
    createdAt: '2026-08-08T04:25:00Z',
    updatedAt: '2026-08-08T04:28:00Z',
  },
];

export const INITIAL_SCANS: Scan[] = [
  {
    id: 'scan-001',
    targetId: 'target-001',
    targetName: 'OmniStore E-Commerce Live Portal',
    targetType: 'url',
    status: 'completed',
    progress: 100,
    startedAt: '2026-08-08T04:00:00Z',
    completedAt: '2026-08-08T04:30:00Z',
    config: {
      engines: [
        'e2e',
        'api',
        'security',
        'visual_regression',
        'accessibility',
        'performance',
        'static_analysis',
        'secret_detection',
      ],
      explorationDepth: 'deep',
      autoRemediate: true,
      generateTests: true,
    },
    summary: {
      critical: 2,
      high: 3,
      medium: 5,
      low: 8,
      info: 12,
      total: 30,
    },
    engineResults: [
      {
        id: 'er-1',
        scanId: 'scan-001',
        engineName: 'e2e',
        status: 'completed',
        durationSeconds: 45.2,
        findingsCount: 4,
        progressMessage: '34/34 pages navigated & vision verified',
      },
      {
        id: 'er-2',
        scanId: 'scan-001',
        engineName: 'api',
        status: 'completed',
        durationSeconds: 28.1,
        findingsCount: 6,
        progressMessage: '42 REST endpoints & GraphQL schema audited',
      },
      {
        id: 'er-3',
        scanId: 'scan-001',
        engineName: 'security',
        status: 'completed',
        durationSeconds: 62.4,
        findingsCount: 3,
        progressMessage: 'OWASP ZAP fuzzer + exploit chain executed',
      },
      {
        id: 'er-4',
        scanId: 'scan-001',
        engineName: 'static_analysis',
        status: 'completed',
        durationSeconds: 14.8,
        findingsCount: 12,
        progressMessage: 'AST parsed 184 files across frontend and backend',
      },
      {
        id: 'er-5',
        scanId: 'scan-001',
        engineName: 'accessibility',
        status: 'completed',
        durationSeconds: 12.0,
        findingsCount: 5,
        progressMessage: 'Axe-core scan completed on 34 pages',
      },
    ],
  },
];

export const INITIAL_TESTS: TestItem[] = [
  {
    id: 'test-1',
    targetId: 'target-001',
    name: 'E2E User Checkout & Payment Flow',
    type: 'e2e',
    language: 'typescript',
    framework: 'playwright',
    source: `import { test, expect } from '@playwright/test';

test('Verify complete guest user checkout flow', async ({ page }) => {
  await page.goto('https://demo-ecommerce.app');
  await page.click('[data-testid="add-to-cart-btn"]');
  await page.click('#checkout-nav-link');
  await page.fill('#card-number-input', '4242424242424242');
  await page.click('[data-testid="pay-now-button"]');
  await expect(page.locator('.order-success-heading')).toBeVisible();
});`,
    debtScore: 78.4,
    flakinessRate: 0.28,
    maintenanceFrequency: 5,
    coverageContribution: 0.85,
    executionTimeMs: 14200,
    lastRunAt: '2026-08-08T04:18:00Z',
    status: 'active',
    originalSelector: '#checkout-nav-link',
    healedSelector: 'button:has-text("Checkout")',
  },
  {
    id: 'test-2',
    targetId: 'target-001',
    name: 'API Order Search Parameterized Query Test',
    type: 'api',
    language: 'typescript',
    framework: 'supertest',
    source: `import request from 'supertest';
import { app } from '../src/app';

describe('POST /api/orders/search', () => {
  it('should sanitize input and handle special characters', async () => {
    const response = await request(app)
      .post('/api/orders/search')
      .send({ query: "' OR 1=1--" });
    expect(response.status).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
  });
});`,
    debtScore: 12.0,
    flakinessRate: 0.01,
    maintenanceFrequency: 1,
    coverageContribution: 0.92,
    executionTimeMs: 850,
    lastRunAt: '2026-08-08T04:12:00Z',
    status: 'active',
  },
  {
    id: 'test-3',
    targetId: 'target-002',
    name: 'Mobile OAuth & Biometric Auth Token Exchange',
    type: 'integration',
    language: 'kotlin',
    framework: 'detox',
    source: `@Test
fun testBiometricTokenExchange() {
  val authResult = WalletAuthClient.exchangeToken("mock_bio_token")
  assertNotNull(authResult.accessToken)
  assertEquals(200, authResult.statusCode)
}`,
    debtScore: 45.1,
    flakinessRate: 0.12,
    maintenanceFrequency: 3,
    coverageContribution: 0.74,
    executionTimeMs: 4300,
    lastRunAt: '2026-08-07T18:00:00Z',
    status: 'active',
  },
  {
    id: 'test-4',
    targetId: 'target-001',
    name: 'Legacy Unmaintained Cart Counter Unit Test',
    type: 'unit',
    language: 'javascript',
    framework: 'jest',
    source: `test('cart item increment', () => {
  // Legacy fragile mock test written 2 years ago
  const cart = { count: 0 };
  cart.count++;
  expect(cart.count).toBe(1);
});`,
    debtScore: 89.2,
    flakinessRate: 0.45,
    maintenanceFrequency: 8,
    coverageContribution: 0.02,
    executionTimeMs: 18000,
    lastRunAt: '2026-08-05T10:00:00Z',
    status: 'deprecated',
  },
];

export const SAMPLE_MULTI_MODAL_ASSERTIONS: MultiModalAssertion[] = [
  {
    id: 'mma-1',
    name: 'Checkout Modal Primary Action Button',
    dom: {
      selector: '[data-testid="checkout-btn"]',
      visible: true,
      text: 'Complete Order ($129.00)',
      passed: true,
      actualText: 'Complete Order ($129.00)',
    },
    visual: {
      screenshot: 'checkout-btn-baseline.png',
      threshold: 0.05,
      layoutDescription: 'Button rendered in bottom-right anchor, solid green #10B981 background',
      passed: false,
      diffPercent: 0.14,
    },
    api: {
      endpoint: '/api/v2/checkout/confirm',
      method: 'POST',
      expectedStatus: 200,
      expectedResponsePartial: { success: true },
      passed: true,
      actualStatus: 200,
    },
    log: {
      maxErrorCount: 0,
      passed: true,
      actualErrorCount: 0,
      errorLogs: [],
    },
    accessibility: {
      minContrastRatio: 4.5,
      requiredAriaLabel: 'Proceed to complete order payment',
      passed: false,
      actualContrastRatio: 2.8,
    },
    overallPassed: false,
    diagnosis:
      'DOM and API layers passed, but Visual diff (14% shift - grayed out class) and Accessibility contrast (2.8 < 4.5) failed. Diagnosis: Button styling class broke optical rendering.',
  },
  {
    id: 'mma-2',
    name: 'User Profile Avatar & Navigation Header',
    dom: {
      selector: '.user-avatar-button',
      visible: true,
      text: 'WA',
      passed: true,
      actualText: 'WA',
    },
    visual: {
      screenshot: 'header-avatar-baseline.png',
      threshold: 0.03,
      layoutDescription: 'Circular avatar image with status indicator badge on top right',
      passed: true,
      diffPercent: 0.01,
    },
    api: {
      endpoint: '/api/user/profile',
      method: 'GET',
      expectedStatus: 200,
      expectedResponsePartial: { username: 'waed' },
      passed: true,
      actualStatus: 200,
    },
    log: {
      maxErrorCount: 0,
      passed: true,
      actualErrorCount: 0,
      errorLogs: [],
    },
    accessibility: {
      minContrastRatio: 4.5,
      requiredAriaLabel: 'Open user settings menu',
      passed: true,
      actualContrastRatio: 6.2,
    },
    overallPassed: true,
    diagnosis: 'All 5 modalities verified successfully. Zero anomalies detected.',
  },
];

export const INITIAL_AGENT_LOGS: AgentActionLog[] = [
  {
    id: 'log-1',
    agentName: 'Exploration Agent',
    actionType: 'navigate',
    timestamp: '2026-08-08T04:02:10Z',
    details: 'Crawled 34 DOM routes. Mapped 18 interactive forms and 42 network endpoints.',
    status: 'info',
  },
  {
    id: 'log-2',
    agentName: 'Exploration Agent',
    actionType: 'inspect',
    timestamp: '2026-08-08T04:12:00Z',
    details: 'Injected boundary strings on /api/orders/search. Triggered raw SQL exception output.',
    status: 'warning',
  },
  {
    id: 'log-3',
    agentName: 'Analysis Agent',
    actionType: 'correlate',
    timestamp: '2026-08-08T04:13:00Z',
    details: 'Correlated SQL injection finding with AST query on src/api/orders.js line 89.',
    status: 'success',
  },
  {
    id: 'log-4',
    agentName: 'Remediation Agent',
    actionType: 'patch',
    timestamp: '2026-08-08T04:15:00Z',
    details: 'Generated parameterized query patch & submitted PR #442 on GitHub.',
    status: 'success',
  },
  {
    id: 'log-5',
    agentName: 'Healing Agent',
    actionType: 'heal',
    timestamp: '2026-08-08T04:18:00Z',
    details: 'Evolved broken selector `#checkout-nav-link` to `button:has-text("Checkout")`. Test self-healed.',
    status: 'success',
  },
];
