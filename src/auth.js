// Admin login/logout logic. There is only ever one logged-in admin at a
// time, identified by their Telegram user_id. Logging in from a new
// account simply overwrites the old session.
import { db } from "./db.js";

/**
 * Tries to log a user in as admin.
 * @param {number} userId - Telegram user_id attempting to log in.
 * @param {string} password - password they typed after /login.
 * @returns {boolean} true if the password matched and the session was saved.
 */
export function login(userId, password) {
  if (password !== process.env.ADMIN_PASSWORD) {
    return false;
  }

  db.prepare(
    `INSERT INTO admin_session (id, telegram_user_id) VALUES (1, ?)
     ON CONFLICT (id) DO UPDATE SET telegram_user_id = excluded.telegram_user_id`
  ).run(userId);

  return true;
}

/** Clears the admin session, whoever is currently logged in. */
export function logout() {
  db.prepare(`DELETE FROM admin_session WHERE id = 1`).run();
}

/**
 * @param {number} userId - Telegram user_id to check.
 * @returns {boolean} true if this user is the currently logged-in admin.
 */
export function isAdmin(userId) {
  const row = db.prepare(`SELECT telegram_user_id FROM admin_session WHERE id = 1`).get();
  return row?.telegram_user_id === userId;
}
