// All SQL for the agents table lives here. We never get a list of who's
// in the group (Bot API has no way to enumerate members) -- instead, an
// agent is created the first time we see them post a photo in the group.
import { db } from "../db.js";

db.exec(`
  CREATE TABLE IF NOT EXISTS agents (
    telegram_user_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    first_seen_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

/** Creates the agent on first sight; does nothing if we already know them. */
export function ensureAgent(userId, name) {
  db.prepare(`INSERT OR IGNORE INTO agents (telegram_user_id, name) VALUES (?, ?)`).run(userId, name);
}

/** @returns {{ telegramUserId: number, name: string } | undefined} */
export function getAgent(userId) {
  const row = db.prepare(`SELECT telegram_user_id, name FROM agents WHERE telegram_user_id = ?`).get(userId);
  if (!row) return undefined;
  return { telegramUserId: row.telegram_user_id, name: row.name };
}
