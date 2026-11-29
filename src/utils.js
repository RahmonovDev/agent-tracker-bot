// Generic helpers shared across handlers.

/** Acknowledges a callback query so Telegram stops showing a loading spinner. */
export async function ack(ctx) {
  try {
    await ctx.answerCallbackQuery();
  } catch {
    // Not fatal, e.g. if the callback query already expired.
  }
}
