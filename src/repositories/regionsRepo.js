// All SQL for the regions table lives here.
import { db } from "../db.js";

db.exec(`
  CREATE TABLE IF NOT EXISTS regions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  )
`);

// Migration safety: older databases may be missing columns added later.
const hasIsDeletedColumn = db
  .prepare(`PRAGMA table_info(regions)`)
  .all()
  .some((col) => col.name === "is_deleted");
if (!hasIsDeletedColumn) {
  db.exec(`ALTER TABLE regions ADD COLUMN is_deleted INTEGER NOT NULL DEFAULT 0`);
}

/** @returns {{ id: number, name: string }[]} all regions that haven't been deleted, newest first. */
export function listRegions() {
  return db.prepare(`SELECT id, name FROM regions WHERE is_deleted = 0 ORDER BY id DESC`).all();
}

/** @returns {{ id: number, name: string } | undefined} */
export function getRegionById(id) {
  return db.prepare(`SELECT id, name FROM regions WHERE id = ? AND is_deleted = 0`).get(id);
}

/** Creates a new region and returns its id. */
export function addRegion(name) {
  const result = db.prepare(`INSERT INTO regions (name) VALUES (?)`).run(name);
  return result.lastInsertRowid;
}

/** Renames a region. */
export function renameRegion(id, name) {
  db.prepare(`UPDATE regions SET name = ? WHERE id = ?`).run(name, id);
}

/**
 * Soft-deletes a region: it disappears from every list, but the row
 * stays so visit history for its shops (already soft-deleted alongside
 * it, see shopsRepo.js) keeps working.
 */
export function deleteRegion(id) {
  db.prepare(`UPDATE regions SET is_deleted = 1 WHERE id = ?`).run(id);
}
