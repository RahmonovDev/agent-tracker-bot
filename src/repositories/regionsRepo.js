// All SQL for the regions table lives here.
import { db } from "../db.js";

db.exec(`
  CREATE TABLE IF NOT EXISTS regions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  )
`);

/** @returns {{ id: number, name: string }[]} all regions, alphabetically. */
export function listRegions() {
  return db.prepare(`SELECT id, name FROM regions ORDER BY name COLLATE NOCASE`).all();
}

/** Creates a new region and returns its id. */
export function addRegion(name) {
  const result = db.prepare(`INSERT INTO regions (name) VALUES (?)`).run(name);
  return result.lastInsertRowid;
}
