import { db } from './index.ts';
import { targets, scans, bugs, testItems, agentLogs } from './schema.ts';

const SEED_TARGETS = [
  {
    id: 'target-001',
    name: 'Local Omnitest Platform App',
    type: 'url',
    url: 'http://localhost:3000',
    environment: 'local',
    authorization: 'none',
    techStack: {
      frontend: ['React 18', 'Tailwind CSS', 'Vite'],
      backend: ['Node.js Express', 'TypeScript', 'Drizzle ORM'],
      database: ['PostgreSQL Cloud SQL'],
      infrastructure: ['Cloud Run Container'],
      apiStyle: ['REST API'],
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastScanStatus: 'pending',
    activeBugsCount: { critical: 0, high: 0, medium: 0, low: 0 },
  },
];

async function seed() {
  console.log('Checking database seed state...');
  try {
    const existing = await db.select().from(targets).limit(1);
    if (existing.length > 0) {
      console.log('Database already contains target records. Skipping seed.');
      return;
    }

    await db.insert(targets).values(SEED_TARGETS as any);
    await db.insert(agentLogs).values([
      {
        id: `log-seed-${Date.now()}`,
        agentName: 'Exploration Agent',
        actionType: 'navigate',
        timestamp: new Date().toISOString(),
        details: 'System initialized. Ready for real target execution.',
        status: 'info',
      },
    ]);

    console.log('Clean database seed completed successfully!');
  } catch (err) {
    console.error('Seed error:', err);
  }
}

seed();
