import { migrate } from 'drizzle-orm/libsql/migrator';
import { createDbClient } from './index';
import { parseArgs } from 'node:util';
import { config } from 'dotenv';
config({ path: '../../.env' });

async function main() {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: {
      test: { type: 'boolean', short: 't' },
    },
    strict: true,
    allowPositionals: true,
  });

  const isTest = values.test ?? false;
  const db = createDbClient();

  console.log(`🔄 Running migrations${isTest ? ' (test mode)' : ''}...`);

  try {
    await migrate(db, { migrationsFolder: './drizzle' });
    console.log('✅ Migrations completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

main();