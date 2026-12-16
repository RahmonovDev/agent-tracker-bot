// One-time tokens for linking the agents' group. An admin gets one from
// Settings while unlinked, carried through Telegram's own
// ?startgroup=<token> deep link -- once the bot joins a group via that
// link, Telegram automatically sends "/start <token>" as a message in
// that group (see handlers/group.js), which is how we confirm this
// specific add was authorized by a logged-in admin, regardless of who
// actually tapped the button.
//
// In memory only, same as auth.js's login throttle -- losing a
// half-finished linking attempt on a restart just means the admin opens
// Settings again and gets a fresh link.
import { randomBytes } from "node:crypto";

const TOKEN_TTL_MS = 5 * 60 * 1000;
const pendingTokens = new Map(); // token -> { adminId, expiresAt }

/**
 * @param {number} adminId
 * @returns {string} a token for this admin to use. Reuses their current
 * one if it's still valid, instead of minting a new one every time
 * Settings happens to be opened.
 */
export function createLinkToken(adminId) {
  for (const [token, entry] of pendingTokens) {
    if (entry.adminId === adminId && entry.expiresAt > Date.now()) return token;
  }

  const token = randomBytes(16).toString("hex");
  pendingTokens.set(token, { adminId, expiresAt: Date.now() + TOKEN_TTL_MS });
  return token;
}

/**
 * Looks up a token and removes it either way (one-time use).
 * @returns {{ adminId: number } | undefined} undefined if the token is
 * unknown or has expired.
 */
export function consumeLinkToken(token) {
  const entry = pendingTokens.get(token);
  pendingTokens.delete(token);
  if (!entry || entry.expiresAt < Date.now()) return undefined;
  return entry;
}
