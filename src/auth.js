// Admin login/logout logic. There is only ever one logged-in admin at a
// time, identified by their Telegram user_id. Logging in from a new
// account simply overwrites the old session.
import { getAdminUserId, setAdminUserId, clearAdminUserId } from "./repositories/adminSessionRepo.js";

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

  setAdminUserId(userId);
  return true;
}

/** Clears the admin session, whoever is currently logged in. */
export function logout() {
  clearAdminUserId();
}

/**
 * @param {number} userId - Telegram user_id to check.
 * @returns {boolean} true if this user is the currently logged-in admin.
 */
export function isAdmin(userId) {
  return getAdminUserId() === userId;
}
