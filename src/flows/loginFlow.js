// The /login flow: asking for the password, then handling whatever the
// user sends next. Split in two because they happen on different kinds
// of update (a command, then a plain text message) -- handlers/login.js
// and stateRouter.js each trigger one half of this same flow.
import { login } from "../auth.js";
import { TEXT } from "../ui/text.js";
import { showControlPanel } from "../ui/panels.js";
import { addToGroupKeyboard } from "../ui/keyboards.js";
import { setUserState, clearUserState } from "../repositories/usersRepo.js";
import { getLinkedGroup } from "../repositories/groupRepo.js";
import { States } from "../states.js";

/** Starts the flow: asks for the password and waits for the reply. */
export async function requestPassword(ctx) {
  setUserState(ctx.from.id, States.AWAITING_PASSWORD);
  await ctx.reply(TEXT.auth.promptPassword);
}

/** Handles the password the user sends while AWAITING_PASSWORD. */
export async function handlePasswordAttempt(ctx) {
  const password = ctx.message.text.trim();
  const ok = login(ctx.from.id, password);
  clearUserState(ctx.from.id);

  // Delete the password message so it doesn't linger in the chat history.
  try {
    await ctx.deleteMessage();
  } catch {
    // Not fatal if this fails (e.g. message already too old to delete).
  }

  await ctx.reply(ok ? TEXT.auth.loginSuccess : TEXT.auth.wrongPassword);
  if (!ok) return;

  // First-time setup: nudge the admin to link the agents' group before
  // they do anything else, without blocking the rest of the menu.
  if (!getLinkedGroup()) {
    await ctx.reply(TEXT.group.onboardingPrompt, { reply_markup: addToGroupKeyboard(ctx.me.username) });
  }

  await showControlPanel(ctx);
}
