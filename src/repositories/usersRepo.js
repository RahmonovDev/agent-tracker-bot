// All SQL for the users table lives here. One row per Telegram user the
// bot has seen, holding both "who is the admin" and "what multi-step flow
// is this person in the middle of" -- both are just facts about a user.
import { db } from "../db.js";

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    telegram_user_id INTEGER PRIMARY KEY,
    is_admin INTEGER NOT NULL DEFAULT 0,
    state TEXT,
    state_data TEXT,
    state_set_at INTEGER,
    setup_message_id INTEGER
  )
`);

// Older versions of this app allowed only one admin at a time and
// enforced that with this index. Multiple admins are allowed now, so
// drop it if it's still there from an existing database file.
db.exec(`DROP INDEX IF EXISTS idx_users_single_admin`);

// Migration safety: older databases may be missing columns added later.
const existingColumns = new Set(db.prepare(`PRAGMA table_info(users)`).all().map((col) => col.name));
if (!existingColumns.has("setup_message_id")) {
  db.exec(`ALTER TABLE users ADD COLUMN setup_message_id INTEGER`);
}
if (!existingColumns.has("state_set_at")) {
  db.exec(`ALTER TABLE users ADD COLUMN state_set_at INTEGER`);
}

// A pending flow (e.g. "waiting for a region name") that's been sitting
// unanswered this long is treated as abandoned rather than acted on.
const STATE_TTL_MS = 10 * 60 * 1000;

/** @returns {boolean} true if this user currently has admin access. */
export function isAdminUser(userId) {
  const row = db.prepare(`SELECT is_admin FROM users WHERE telegram_user_id = ?`).get(userId);
  return row?.is_admin === 1;
}

/** Grants this user admin access, without affecting anyone else's. */
export function setAdmin(userId) {
  db.prepare(
    `INSERT INTO users (telegram_user_id, is_admin) VALUES (?, 1)
     ON CONFLICT (telegram_user_id) DO UPDATE SET is_admin = 1`
  ).run(userId);
}

/** Removes admin access from this user only. */
export function clearAdmin(userId) {
  db.prepare(`UPDATE users SET is_admin = 0 WHERE telegram_user_id = ?`).run(userId);
}

/** @returns {number[]} the Telegram user ids of everyone currently logged in as admin. */
export function listAdminUserIds() {
  return db.prepare(`SELECT telegram_user_id FROM users WHERE is_admin = 1`).all().map((row) => row.telegram_user_id);
}

/**
 * @returns {{ state: string, data: any } | undefined} undefined if there's
 * no pending state, or if there was one but it's older than STATE_TTL_MS
 * (abandoned -- cleared on read instead of being acted on).
 */
export function getUserState(userId) {
  const row = db.prepare(`SELECT state, state_data, state_set_at FROM users WHERE telegram_user_id = ?`).get(userId);
  if (!row || !row.state) return undefined;

  if (row.state_set_at && Date.now() - row.state_set_at > STATE_TTL_MS) {
    clearUserState(userId);
    return undefined;
  }

  return { state: row.state, data: row.state_data ? JSON.parse(row.state_data) : null };
}

/** Sets (or replaces) a user's current state. */
export function setUserState(userId, state, data = null) {
  db.prepare(
    `INSERT INTO users (telegram_user_id, state, state_data, state_set_at) VALUES (?, ?, ?, ?)
     ON CONFLICT (telegram_user_id) DO UPDATE SET
       state = excluded.state, state_data = excluded.state_data, state_set_at = excluded.state_set_at`
  ).run(userId, state, data ? JSON.stringify(data) : null, Date.now());
}

/** Clears a user's state, e.g. once a flow finishes or is abandoned. */
export function clearUserState(userId) {
  db.prepare(`UPDATE users SET state = NULL, state_data = NULL, state_set_at = NULL WHERE telegram_user_id = ?`).run(
    userId
  );
}

/**
 * The message id of the last "group setup status" message (e.g. "add me
 * to a group", "make me admin") sent to this user, so it can be deleted
 * once a newer status replaces it instead of piling up in the chat.
 * @returns {number | undefined}
 */
export function getSetupMessageId(userId) {
  const row = db.prepare(`SELECT setup_message_id FROM users WHERE telegram_user_id = ?`).get(userId);
  return row?.setup_message_id ?? undefined;
}

/** Remembers the message id of the setup-status message just sent to this user. */
export function setSetupMessageId(userId, messageId) {
  db.prepare(
    `INSERT INTO users (telegram_user_id, setup_message_id) VALUES (?, ?)
     ON CONFLICT (telegram_user_id) DO UPDATE SET setup_message_id = excluded.setup_message_id`
  ).run(userId, messageId);
}
