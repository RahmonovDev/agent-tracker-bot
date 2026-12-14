// All SQL for the linked group lives here. One company per bot for now,
// so this is a single row, same idea as a settings table. Tracks not
// just which group is linked, but whether the bot has actually been
// made admin there yet -- the menu stays gated until both are true.
import { db } from "../db.js";

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    group_chat_id INTEGER,
    group_title TEXT,
    group_is_admin INTEGER DEFAULT 0
  )
`);

// Migration safety: older databases may have this table without the
// group_is_admin column.
const hasIsAdminColumn = db
  .prepare(`PRAGMA table_info(settings)`)
  .all()
  .some((col) => col.name === "group_is_admin");
if (!hasIsAdminColumn) {
  db.exec(`ALTER TABLE settings ADD COLUMN group_is_admin INTEGER DEFAULT 0`);
}

/** @returns {{ chatId: number, title: string, isAdmin: boolean } | undefined} */
export function getLinkedGroup() {
  const row = db.prepare(`SELECT group_chat_id, group_title, group_is_admin FROM settings WHERE id = 1`).get();
  if (!row || row.group_chat_id == null) return undefined;
  return { chatId: row.group_chat_id, title: row.group_title, isAdmin: row.group_is_admin === 1 };
}

/** Links (or replaces) the agents' group. Always starts out not-admin. */
export function setLinkedGroup(chatId, title) {
  db.prepare(
    `INSERT INTO settings (id, group_chat_id, group_title, group_is_admin) VALUES (1, ?, ?, 0)
     ON CONFLICT (id) DO UPDATE SET group_chat_id = excluded.group_chat_id, group_title = excluded.group_title, group_is_admin = 0`
  ).run(chatId, title);
}

/** Marks the linked group as one where the bot is now an admin. */
export function markGroupAdmin() {
  db.prepare(`UPDATE settings SET group_is_admin = 1 WHERE id = 1`).run();
}

/** Unlinks the current group. */
export function clearLinkedGroup() {
  db.prepare(`UPDATE settings SET group_chat_id = NULL, group_title = NULL, group_is_admin = 0 WHERE id = 1`).run();
}

/**
 * Updates just the chat id of the linked group, keeping its title and
 * admin flag as-is -- for when Telegram upgrades a basic group to a
 * supergroup (this also happens when a group is switched to public,
 * since public groups must be supergroups), which assigns it a brand
 * new chat id even though it's the same group. Does nothing if the
 * group that migrated isn't the one currently linked.
 */
export function migrateLinkedGroupChatId(oldChatId, newChatId) {
  db.prepare(`UPDATE settings SET group_chat_id = ? WHERE id = 1 AND group_chat_id = ?`).run(newChatId, oldChatId);
}
