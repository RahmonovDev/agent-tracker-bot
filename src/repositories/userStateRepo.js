// All SQL for the user_state table lives here. It tracks, per Telegram
// user, what multi-step flow (if any) they're in the middle of -- e.g.
// "waiting for them to send the admin password". `data` is a spot for
// any extra context a future flow needs (JSON-encoded), null otherwise.
import { db } from "../db.js";

db.exec(`
  CREATE TABLE IF NOT EXISTS user_state (
    telegram_user_id INTEGER PRIMARY KEY,
    state TEXT NOT NULL,
    data TEXT
  )
`);

/** @returns {{ state: string, data: any } | undefined} */
export function getUserState(userId) {
  const row = db.prepare(`SELECT state, data FROM user_state WHERE telegram_user_id = ?`).get(userId);
  if (!row) return undefined;
  return { state: row.state, data: row.data ? JSON.parse(row.data) : null };
}

/** Sets (or replaces) a user's current state. */
export function setUserState(userId, state, data = null) {
  db.prepare(
    `INSERT INTO user_state (telegram_user_id, state, data) VALUES (?, ?, ?)
     ON CONFLICT (telegram_user_id) DO UPDATE SET state = excluded.state, data = excluded.data`
  ).run(userId, state, data ? JSON.stringify(data) : null);
}

/** Clears a user's state, e.g. once a flow finishes or is abandoned. */
export function clearUserState(userId) {
  db.prepare(`DELETE FROM user_state WHERE telegram_user_id = ?`).run(userId);
}
