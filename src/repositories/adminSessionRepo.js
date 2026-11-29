// All SQL for the admin_session table lives here. Nothing outside this
// file should know this table exists -- auth.js just calls these functions.
import { db } from "../db.js";

// Holds exactly one row: the Telegram user_id of whoever is currently
// logged in as admin. `id` is always 1, so we only ever have one row and
// can update it in place when someone logs in from a different account.
db.exec(`
  CREATE TABLE IF NOT EXISTS admin_session (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    telegram_user_id INTEGER
  )
`);

/** @returns {number | undefined} the logged-in admin's user_id, or undefined if no one is logged in. */
export function getAdminUserId() {
  const row = db.prepare(`SELECT telegram_user_id FROM admin_session WHERE id = 1`).get();
  return row?.telegram_user_id ?? undefined;
}

/** Sets (or replaces) the logged-in admin. */
export function setAdminUserId(userId) {
  db.prepare(
    `INSERT INTO admin_session (id, telegram_user_id) VALUES (1, ?)
     ON CONFLICT (id) DO UPDATE SET telegram_user_id = excluded.telegram_user_id`
  ).run(userId);
}

/** Clears the admin session, whoever is currently logged in. */
export function clearAdminUserId() {
  db.prepare(`DELETE FROM admin_session WHERE id = 1`).run();
}
