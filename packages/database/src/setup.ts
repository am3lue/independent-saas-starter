import { config } from 'dotenv';
config({ path: '../../.env' });

import { createClient } from '@libsql/client';

async function main() {
  const url = process.env.TURSO_DATABASE_URL || 'file:./local.db';
  const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

  console.log(`🔗 Connecting to database: ${url}`);

  const client = createClient({ url, authToken });

  // Test connection
  try {
    await client.execute('SELECT 1');
    console.log('✅ Database connection established');
  } catch (e) {
    console.error('❌ Failed to connect to database:', e);
    process.exit(1);
  }

  // Read and execute the migration SQL directly
  const fs = await import('node:fs/promises');
  const path = await import('node:path');

  // Find the latest migration file
  const drizzleDir = path.join(__dirname, '..', 'drizzle');
  const files = await fs.readdir(drizzleDir).catch(() => []);
  const sqlFiles = files.filter(f => f.endsWith('.sql') && f.startsWith('0000'));

  if (sqlFiles.length === 0) {
    console.error('❌ No migration SQL files found. Run drizzle-kit generate first.');
    process.exit(1);
  }

  // Sort to get the latest
  sqlFiles.sort();
  const latestSqlFile = sqlFiles[sqlFiles.length - 1];
  const migrationPath = path.join(drizzleDir, latestSqlFile);
  const sqlContent = await fs.readFile(migrationPath, 'utf-8');

  console.log(`📄 Using migration: ${latestSqlFile}`);

  // Split by statement-breakpoint
  const statements = sqlContent.split('--> statement-breakpoint');

  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;

  for (const stmt of statements) {
    const trimmed = stmt.trim();
    if (!trimmed) continue;
    try {
      await client.execute(trimmed);
      successCount++;
    } catch (e: any) {
      // Ignore "table already exists" errors
      if (e.message?.includes('already exists') || e.message?.includes('duplicate')) {
        skipCount++;
      } else {
        errorCount++;
        console.error(`❌ Error executing: ${trimmed.substring(0, 100)}...`);
        console.error(`   ${e.message}`);
      }
    }
  }

  console.log(`\n✅ Schema migration completed`);
  console.log(`   ✔️  ${successCount} statements executed`);
  console.log(`   ⚠️  ${skipCount} statements skipped (already exist)`);
  console.log(`   ❌ ${errorCount} errors`);
}

main().catch((e) => {
  console.error('❌ Setup failed:', e);
  process.exit(1);
});