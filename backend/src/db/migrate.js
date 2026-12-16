import { pool } from "./pool.js";

const sql = `
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  project_type TEXT NOT NULL,
  categories TEXT[] NOT NULL DEFAULT '{}',
  stack TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT,
  image_alt TEXT,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS process_steps (
  id SERIAL PRIMARY KEY,
  step_number INT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  deliverable TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS blueprint_items (
  id SERIAL PRIMARY KEY,
  item_key TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  group_name TEXT NOT NULL,
  phase TEXT NOT NULL,
  weeks INT NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  need TEXT,
  message TEXT NOT NULL,
  blueprint_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE contact_messages
  ADD COLUMN IF NOT EXISTS blueprint_json JSONB;

CREATE TABLE IF NOT EXISTS blueprint_submissions (
  id SERIAL PRIMARY KEY,
  selected_keys TEXT[] NOT NULL DEFAULT '{}',
  selected_names TEXT[] NOT NULL DEFAULT '{}',
  scope_label TEXT,
  weeks_low INT,
  weeks_high INT,
  draft_no TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

async function migrate() {
  try {
    await pool.query(sql);
    console.log("Migration complete.");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

migrate();
