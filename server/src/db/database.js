import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, '../../placement_tracker.sqlite');
const schemaPath = path.resolve(__dirname, 'schema.sql');

export const db = new DatabaseSync(dbPath);

// Initialize tables
export function initDatabase() {
  const schema = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schema);

  // Safe migrations for existing SQLite databases
  const cols = db.prepare('PRAGMA table_info(external_profiles)').all().map(c => c.name);
  const migrations = [
    ['verification_code', 'VARCHAR(32)'],
    ['leetcode_verified', 'BOOLEAN DEFAULT 0'],
    ['codeforces_verified', 'BOOLEAN DEFAULT 0'],
    ['gfg_verified', 'BOOLEAN DEFAULT 0'],
    ['github_verified', 'BOOLEAN DEFAULT 0'],
    ['leetcode_topic_stats', 'TEXT']
  ];
  for (const [col, type] of migrations) {
    if (!cols.includes(col)) {
      db.exec(`ALTER TABLE external_profiles ADD COLUMN ${col} ${type}`);
    }
  }

  console.log('Database schema verified at', dbPath);
}

// Database helper functions
export function all(sql, params = []) {
  const stmt = db.prepare(sql);
  return stmt.all(...params);
}

export function get(sql, params = []) {
  const stmt = db.prepare(sql);
  return stmt.get(...params);
}

export function run(sql, params = []) {
  const stmt = db.prepare(sql);
  return stmt.run(...params);
}

export default {
  db,
  initDatabase,
  all,
  get,
  run
};
