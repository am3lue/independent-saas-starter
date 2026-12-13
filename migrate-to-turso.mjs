#!/usr/bin/env node
// Migration script for Turso database
// Run with: node migrate-to-turso.mjs
// Requires TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in .env or environment

import { config } from 'dotenv';
config();

import { createClient } from '@libsql/client/http';
import { readFileSync } from 'fs';
import { join } from 'path';

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || !authToken) {
  console.error('❌ Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN');
  console.error('Set them in .env or environment variables');
  process.exit(1);
}

const client = createClient({ url, authToken });

async function migrate() {
  try {
    console.log('🔄 Connecting to Turso...');
    console.log(`📍 Database: ${url}`);
    
    const migrationSQL = readFileSync(join(process.cwd(), 'packages/database/drizzle/0000_damp_scarlet_spider.sql'), 'utf8')
      .replace(/`/g, '"'); // Convert MySQL backticks to SQLite double quotes
    
    const statements = migrationSQL.split('--> statement-breakpoint').filter(s => s.trim());
    
    console.log(`📝 Found ${statements.length} statements`);
    
    let success = 0;
    let failed = 0;
    
    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i].trim();
      if (!stmt) continue;
      
      try {
        await client.execute(stmt);
        success++;
        if (i % 25 === 0) console.log(`  ✓ ${i + 1}/${statements.length}`);
      } catch (e) {
        if (!e.message.includes('already exists') && !e.message.includes('UNIQUE constraint')) {
          console.error(`  ✗ Statement ${i + 1} failed:`, e.message.slice(0, 120));
        }
        failed++;
      }
    }
    
    console.log(`✅ Migration completed! Success: ${success}, Failed: ${failed}`);
  } catch (e) {
    console.error('❌ Migration failed:', e.message);
    process.exit(1);
  } finally {
    client.close();
  }
}

migrate();
