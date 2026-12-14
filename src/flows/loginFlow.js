// The /login flow: asking for the password, then handling whatever the
// user sends next. Split in two because they happen on different kinds
// of update (a command, then a plain text message) -- handlers/login.js
// and stateRouter.js each trigger one half of this same flow.
import { login, isLoginLocked } from "../auth.js";
import { TEXT } from "../ui/text.js";
import { showControlPanel } from "../ui/panels.js";
import { addToGroupKeyboard } from "../ui/keyboards.js";
import { setUserState, clearUserState } from "../repositories/usersRepo.js";
import { getLinkedGroup } from "../repositories/groupRepo.js";
import { sendSetupMessage } from "../utils.js";
import { States } from "../states.js";

/** Starts the flow: asks for the password and waits for the reply. */
export async function requestPassword(ctx) {
  setUserState(ctx.from.id, States.AWAITING_PASSWORD);
  await ctx.reply(TEXT.auth.promptPassword);
}

/** Handles the password the user sends while AWAITING_PASSWORD. */
export async function handlePasswordAttempt(ctx) {
  const password = ctx.message.text.trim();
  // Checked before the attempt: if this is the attempt that newly trips
  // the lockout, they still get the normal "wrong password" reply for it,
  // and only hear about the lockout on the next try.
  const wasLockedAlready = isLoginLocked(ctx.from.id);
  const ok = login(ctx.from.id, password);
  clearUserState(ctx.from.id);

  // Delete the password message so it doesn't linger in the chat history.
  try {
    await ctx.deleteMessage();
  } catch {
    // Not fatal if this fails (e.g. message already too old to delete).
  }

  if (!ok && wasLockedAlready) {
    await ctx.reply(TEXT.auth.loginLocked);
    return;
  }

  await ctx.reply(ok ? TEXT.auth.loginSuccess : TEXT.auth.wrongPassword);
  if (!ok) return;

  // First-time setup: the menu stays hidden until the bot is both linked
  // to a group and made admin there. Once that happens, every logged-in
  // admin gets the menu pushed to them automatically (see handlers/group.js).
  const group = getLinkedGroup();
  if (!group) {
    await sendSetupMessage(ctx.api, ctx.from.id, TEXT.group.onboardingPrompt, {
      reply_markup: addToGroupKeyboard(ctx.me.username),
    });
    return;
  }
  if (!group.isAdmin) {
    await sendSetupMessage(ctx.api, ctx.from.id, TEXT.group.awaitingAdminPrompt(group.title));
    return;
  }

  await showControlPanel(ctx);
}
