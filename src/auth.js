// Admin login/logout logic. Anyone who knows the shared password can log
// in -- admin access is a per-user flag, not a single global slot, so
// multiple people can be logged in as admin at the same time.
//
// Wrong-password attempts are throttled per Telegram user_id (not
// globally -- one person guessing wrong can't lock everyone else out)
// to slow down anyone trying to brute-force the shared password.
import { timingSafeEqual } from "node:crypto";
import { isAdminUser, setAdmin, clearAdmin, clearUserState } from "./repositories/usersRepo.js";
import { ADMIN_PASSWORD } from "./config/config.js";

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;

// userId -> { count, lockedUntil }. In memory only -- losing this on a
// restart just means the throttle resets, which is fine.
const failedAttempts = new Map();

/** Compares two strings without leaking how much of them matched via timing. */
function safeCompare(a, b) {
  const bufA = Buffer.from(String(a), "utf8");
  const bufB = Buffer.from(String(b), "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function recordFailedAttempt(userId) {
  const entry = failedAttempts.get(userId) ?? { count: 0, lockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= MAX_ATTEMPTS) {
    entry.lockedUntil = Date.now() + LOCKOUT_MS;
    entry.count = 0;
  }
  failedAttempts.set(userId, entry);
}

/**
 * @param {number} userId
 * @returns {boolean} true if this user has guessed wrong too many times
 * recently and should wait before trying again.
 */
export function isLoginLocked(userId) {
  const entry = failedAttempts.get(userId);
  return !!entry && entry.lockedUntil > Date.now();
}

/**
 * Tries to log a user in as admin.
 * @param {number} userId - Telegram user_id attempting to log in.
 * @param {string} password - password they sent.
 * @returns {boolean} true if the password matched and admin access was granted.
 */
export function login(userId, password) {
  if (isLoginLocked(userId)) {
    return false;
  }

  if (!safeCompare(password, ADMIN_PASSWORD ?? "")) {
    recordFailedAttempt(userId);
    return false;
  }

  failedAttempts.delete(userId);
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
  // Also drop any pending admin action (e.g. "waiting for a region
  // name") so it can't still go through now that they're logged out.
  clearUserState(userId);
  return true;
}

/**
 * @param {number} userId - Telegram user_id to check.
 * @returns {boolean} true if this user currently has admin access.
 */
export function isAdmin(userId) {
  return isAdminUser(userId);
}
