// All SQL for the linked group lives here. One company per bot for now,
// so this is a single row, same idea as a settings table.
import { db } from "../db.js";

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    group_chat_id INTEGER,
    group_title TEXT
  )
`);

/** @returns {{ chatId: number, title: string } | undefined} */
export function getLinkedGroup() {
  const row = db.prepare(`SELECT group_chat_id, group_title FROM settings WHERE id = 1`).get();
  if (!row || row.group_chat_id == null) return undefined;
  return { chatId: row.group_chat_id, title: row.group_title };
}

/** Links (or replaces) the agents' group. */
export function setLinkedGroup(chatId, title) {
  db.prepare(
    `INSERT INTO settings (id, group_chat_id, group_title) VALUES (1, ?, ?)
     ON CONFLICT (id) DO UPDATE SET group_chat_id = excluded.group_chat_id, group_title = excluded.group_title`
  ).run(chatId, title);
}

/** Unlinks the current group. */
export function clearLinkedGroup() {
  db.prepare(`UPDATE settings SET group_chat_id = NULL, group_title = NULL WHERE id = 1`).run();
}
