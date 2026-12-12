import { existsSync } from "node:fs";

const schema = "database/schema/0001_initial.sql";
if (!existsSync(schema)) {
  console.error(`Missing database schema: ${schema}`);
  process.exit(1);
}
console.log(`Found ${schema}`);
