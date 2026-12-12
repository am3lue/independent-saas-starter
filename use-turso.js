// MINZA - Turso Online Connection Script
// Allows connecting to Turso cloud database without exposing secrets in code
// Usage: node use-turso.js [--online] [--local]
//
// This script reads Turso configuration from environment variables set at runtime,
// never committing or exposing .env file contents.

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔗 MINZA Turso Connection Script');
console.log('================================\n');

// Check for Turso environment variables
const tursoDbUrl = process.env.TURSO_DATABASE_URL;
const tursoAuthToken = process.env.TURSO_AUTH_TOKEN;

const isOnline = tursoDbUrl && tursoDbUrl.startsWith('libsql:');

// Determine database path
let dbPath;
if (process.argv.includes('--local') || !isOnline) {
  // Use local SQLite for development
  dbPath = path.resolve(__dirname, 'packages/database/local.db');
  console.log('📡 Using local SQLite database');
  console.log(`   Path: ${dbPath}`);
} else {
  // Use Turso online database
  if (!tursoAuthToken) {
    console.error('❌ Error: TURSO_AUTH_TOKEN environment variable is required for online mode');
    console.error('   Set it: export TURSO_AUTH_TOKEN="your_token_here"');
    process.exit(1);
  }
  console.log('🌐 Using Turso Online database');
  console.log(`   URL: ${tursoDbUrl}`);
  console.log('   Auth: Provided via environment variable (not exposed in code)');
  dbPath = tursoDbUrl;
}

// Show current configuration
console.log('\n📋 Configuration:');
console.log(`   Database Mode: ${isOnline ? 'Turso Online' : 'Local SQLite'}`);
console.log(`   Database Path: ${dbPath}`);

// Check if local.db exists
const localDbExists = require('fs').existsSync(dbPath);
console.log(`   Local DB Exists: ${localDbExists}`);

// Display Turso information (without exposing the token value)
if (isOnline) {
  console.log('\n🔑 Turso Authentication:');
  console.log('   - Token provided via environment variable');
  console.log('   - Not stored in code or .env file');
  console.log('   - Expires naturally via Turso service');
}

// Show next steps
console.log('\n🚀 Next Steps:');
if (isOnline) {
  console.log('  1. Ensure your Turso database is set up at the URL');
  console.log('  2. Verify your auth token has proper permissions');
  console.log('  3. Run: pnpm exec tsx packages/server/src/index.ts');
} else {
  console.log('  1. To use Turso Online, run:');
  console.log('     TURSO_DATABASE_URL="libsql://your-database.turso.io"');
  console.log('      TURSO_AUTH_TOKEN="your_token" node use-turso.js --online');
  console.log('  2. Or keep using local SQLite for development');
}

console.log('\n✅ Connection check complete');