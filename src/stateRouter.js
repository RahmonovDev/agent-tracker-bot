// Routes a plain text message to whatever multi-step flow the sender is
// currently in the middle of (tracked in user_state). Right now the only
// flow is "waiting for the admin password", but future flows (e.g.
// "waiting for the next shop name") plug in here the same way: add a
// case below and a constant in src/states.js.
import { States } from "./states.js";
import { getUserState, clearUserState } from "./repositories/userStateRepo.js";
import { login } from "./auth.js";
import { messages } from "./messages.js";

export function registerStateRouter(bot) {
  bot.on("message:text", async (ctx) => {
    // State is only ever set from private-chat flows, so ignore group text.
    if (ctx.chat.type !== "private") return;

    const userState = getUserState(ctx.from.id);
    if (!userState) return;

    if (userState.state === States.AWAITING_PASSWORD) {
      await handleAwaitingPassword(ctx);
    }
  });
}

async function handleAwaitingPassword(ctx) {
  const password = ctx.message.text.trim();
  const ok = login(ctx.from.id, password);
  clearUserState(ctx.from.id);

  // Delete the password message so it doesn't linger in the chat history.
  try {
    await ctx.deleteMessage();
  } catch {
    // Not fatal if this fails (e.g. message already too old to delete).
  }

  await ctx.reply(ok ? messages.loginSuccess : messages.loginWrongPassword);
}
