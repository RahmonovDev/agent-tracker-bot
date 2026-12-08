// All SQL for the shops table lives here. Each shop belongs to a region.
import { db } from "../db.js";

db.exec(`
  CREATE TABLE IF NOT EXISTS shops (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    region_id INTEGER NOT NULL,
    name TEXT NOT NULL
  )
`);

/** @returns {{ id: number, name: string }[]} all shops in a region, alphabetically. */
export function listShopsByRegion(regionId) {
  return db
    .prepare(`SELECT id, name FROM shops WHERE region_id = ? ORDER BY name COLLATE NOCASE`)
    .all(regionId);
}

/** @returns {{ id: number, name: string }[]} every shop, regardless of region. */
export function listAllShops() {
  return db.prepare(`SELECT id, name FROM shops ORDER BY name COLLATE NOCASE`).all();
}

/** Creates a new shop in the given region and returns its id. */
export function addShop(regionId, name) {
  const result = db.prepare(`INSERT INTO shops (region_id, name) VALUES (?, ?)`).run(regionId, name);
  return result.lastInsertRowid;
}

/** @returns {{ id: number, region_id: number, name: string } | undefined} */
export function getShopById(id) {
  return db.prepare(`SELECT id, region_id, name FROM shops WHERE id = ?`).get(id);
}

/** Renames a shop. */
export function renameShop(id, name) {
  db.prepare(`UPDATE shops SET name = ? WHERE id = ?`).run(name, id);
}

/** Deletes a shop. */
export function deleteShop(id) {
  db.prepare(`DELETE FROM shops WHERE id = ?`).run(id);
}
