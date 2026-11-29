// Admin login/logout logic. Anyone who knows the shared password can log
// in -- admin access is a per-user flag, not a single global slot, so
// multiple people can be logged in as admin at the same time.
import { isAdminUser, setAdmin, clearAdmin } from "./repositories/usersRepo.js";
import { ADMIN_PASSWORD } from "./config/config.js";

/**
 * Tries to log a user in as admin.
 * @param {number} userId - Telegram user_id attempting to log in.
 * @param {string} password - password they sent.
 * @returns {boolean} true if the password matched and admin access was granted.
 */
export function login(userId, password) {
  if (password !== ADMIN_PASSWORD) {
    return false;
  }

  setAdmin(userId);
  return true;
}

/**
 * Logs out, but only if this user actually has admin access.
 * @param {number} userId - Telegram user_id requesting logout.
 * @returns {boolean} true if they were an admin and got logged out.
 */
export function logout(userId) {
  if (!isAdmin(userId)) {
    return false;
  }

  clearAdmin(userId);
  return true;
}

/**
 * @param {number} userId - Telegram user_id to check.
 * @returns {boolean} true if this user currently has admin access.
 */
export function isAdmin(userId) {
  return isAdminUser(userId);
}
