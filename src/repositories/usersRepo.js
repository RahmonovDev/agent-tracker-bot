// All SQL for the users table lives here. One row per Telegram user the
// bot has seen, holding both "who is the admin" and "what multi-step flow
// is this person in the middle of" -- both are just facts about a user.
import { db } from "../db.js";

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    telegram_user_id INTEGER PRIMARY KEY,
    is_admin INTEGER NOT NULL DEFAULT 0,
    state TEXT,
    state_data TEXT
  )
`);

// Enforces "at most one admin, ever" at the database level, not just by
// convention in our code.
db.exec(`
  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_single_admin
  ON users (is_admin) WHERE is_admin = 1
`);

const setAdminTx = db.transaction((userId) => {
  db.prepare(`UPDATE users SET is_admin = 0 WHERE is_admin = 1`).run();
  db.prepare(
    `INSERT INTO users (telegram_user_id, is_admin) VALUES (?, 1)
     ON CONFLICT (telegram_user_id) DO UPDATE SET is_admin = 1`
  ).run(userId);
});

/** @returns {number | undefined} the logged-in admin's user_id, or undefined if no one is logged in. */
export function getAdminUserId() {
  const row = db.prepare(`SELECT telegram_user_id FROM users WHERE is_admin = 1`).get();
  return row?.telegram_user_id ?? undefined;
}

/** Sets (or replaces) the logged-in admin, clearing whoever had it before. */
export function setAdminUserId(userId) {
  setAdminTx(userId);
}

/** Clears the admin session, whoever is currently logged in. */
export function clearAdminUserId() {
  db.prepare(`UPDATE users SET is_admin = 0 WHERE is_admin = 1`).run();
}

/** @returns {{ state: string, data: any } | undefined} */
export function getUserState(userId) {
  const row = db.prepare(`SELECT state, state_data FROM users WHERE telegram_user_id = ?`).get(userId);
  if (!row || !row.state) return undefined;
  return { state: row.state, data: row.state_data ? JSON.parse(row.state_data) : null };
}

/** Sets (or replaces) a user's current state. */
export function setUserState(userId, state, data = null) {
  db.prepare(
    `INSERT INTO users (telegram_user_id, state, state_data) VALUES (?, ?, ?)
     ON CONFLICT (telegram_user_id) DO UPDATE SET state = excluded.state, state_data = excluded.state_data`
  ).run(userId, state, data ? JSON.stringify(data) : null);
}

/** Clears a user's state, e.g. once a flow finishes or is abandoned. */
export function clearUserState(userId) {
  db.prepare(`UPDATE users SET state = NULL, state_data = NULL WHERE telegram_user_id = ?`).run(userId);
}
