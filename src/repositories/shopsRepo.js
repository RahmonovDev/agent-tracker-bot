// All SQL for the shops table lives here. Each shop belongs to a region.
import { db } from "../db.js";

db.exec(`
  CREATE TABLE IF NOT EXISTS shops (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    region_id INTEGER NOT NULL,
    name TEXT NOT NULL
  )
`);

// Migration safety: older databases may be missing columns added later.
const hasIsDeletedColumn = db
  .prepare(`PRAGMA table_info(shops)`)
  .all()
  .some((col) => col.name === "is_deleted");
if (!hasIsDeletedColumn) {
  db.exec(`ALTER TABLE shops ADD COLUMN is_deleted INTEGER NOT NULL DEFAULT 0`);
}

/** @returns {{ id: number, name: string }[]} shops in a region that haven't been deleted, newest first. */
export function listShopsByRegion(regionId) {
  return db
    .prepare(`SELECT id, name FROM shops WHERE region_id = ? AND is_deleted = 0 ORDER BY id DESC`)
    .all(regionId);
}

/** @returns {{ id: number, name: string }[]} every non-deleted shop, regardless of region, newest first. */
export function listAllShops() {
  return db.prepare(`SELECT id, name FROM shops WHERE is_deleted = 0 ORDER BY id DESC`).all();
}

/** @returns {number} how many non-deleted shops a region has, e.g. to warn before deleting the region. */
export function countActiveShopsByRegion(regionId) {
  return db.prepare(`SELECT COUNT(*) AS count FROM shops WHERE region_id = ? AND is_deleted = 0`).get(regionId).count;
}

/** Creates a new shop in the given region and returns its id. */
export function addShop(regionId, name) {
  const result = db.prepare(`INSERT INTO shops (region_id, name) VALUES (?, ?)`).run(regionId, name);
  return result.lastInsertRowid;
}

/** @returns {{ id: number, region_id: number, name: string } | undefined} */
export function getShopById(id) {
  return db.prepare(`SELECT id, region_id, name FROM shops WHERE id = ? AND is_deleted = 0`).get(id);
}

/** Renames a shop. */
export function renameShop(id, name) {
  db.prepare(`UPDATE shops SET name = ? WHERE id = ?`).run(name, id);
}

/**
 * Soft-deletes a shop: it disappears from every list and from caption
 * matching, but the row stays so past visits recorded against it keep
 * working.
 */
export function deleteShop(id) {
  db.prepare(`UPDATE shops SET is_deleted = 1 WHERE id = ?`).run(id);
}

/** Soft-deletes every shop in a region at once, e.g. when the region itself is deleted. */
export function softDeleteShopsByRegion(regionId) {
  db.prepare(`UPDATE shops SET is_deleted = 1 WHERE region_id = ?`).run(regionId);
}
