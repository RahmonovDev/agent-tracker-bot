// Generic helpers shared across handlers.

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
