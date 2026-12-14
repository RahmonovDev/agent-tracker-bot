// Generic helpers shared across handlers.
import { getSetupMessageId, setSetupMessageId } from "./repositories/usersRepo.js";

/** Acknowledges a callback query so Telegram stops showing a loading spinner. */
export async function ack(ctx) {
  try {
    await ctx.answerCallbackQuery();
  } catch {
    // Not fatal, e.g. if the callback query already expired.
  }
}

/**
 * Updates a panel in place when possible (pressing a button re-renders the
 * same message) instead of sending a new message every time someone
 * navigates. Falls back to a fresh reply when there's nothing to edit.
 */
export async function showPanel(ctx, text, extra) {
  if (ctx.callbackQuery) {
    try {
      return await ctx.editMessageText(text, extra);
    } catch (e) {
      const description = e?.description || e?.message || "";
      if (description.includes("message is not modified")) return;
      // Fall through to a fresh reply, e.g. if the old message is too old to edit.
    }
  }

  return ctx.reply(text, extra);
}

/**
 * Sends a group-setup status message (e.g. "add me to a group", "make
 * me admin") to one user, deleting whichever status message we last
 * sent them first -- so the chat shows only the current step instead of
 * piling up every nudge along the way.
 */
export async function sendSetupMessage(api, userId, text, extra) {
  const previousId = getSetupMessageId(userId);
  if (previousId) {
    try {
      await api.deleteMessage(userId, previousId);
    } catch {
      // Too old to delete, or already gone -- not fatal.
    }
  }

  const sent = await api.sendMessage(userId, text, extra);
  setSetupMessageId(userId, sent.message_id);
}

/**
 * Splits a message into one name per line, for mass-adding several
 * regions/shops at once by pasting a list. Blank lines are dropped.
 */
export function splitLines(text) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * A link that jumps straight to one message in a group, for reports to
 * point back at the original proof photo. Only works for supergroups
 * (internal id starting with "-100", which every active group with a
 * bot admin ends up as) -- returns undefined otherwise rather than a
 * broken link.
 */
export function buildMessageLink(chatId, messageId) {
  const match = String(chatId).match(/^-100(\d+)$/);
  if (!match) return undefined;
  return `https://t.me/c/${match[1]}/${messageId}`;
}

/**
 * Escapes text headed into an HTML-formatted message. Needed anywhere a
 * Telegram display name or an admin-typed shop/region name gets
 * interpolated into a `parse_mode: "HTML"` message, since both are
 * free text that could otherwise contain `<`, `>`, or `&`.
 */
export function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
