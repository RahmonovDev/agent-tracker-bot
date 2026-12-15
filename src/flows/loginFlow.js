// The /login flow: asking for the password, then handling whatever the
// user sends next. Split in two because they happen on different kinds
// of update (a command, then a plain text message) -- handlers/login.js
// and stateRouter.js each trigger one half of this same flow.
import { login, isLoginLocked } from "../auth.js";
import { TEXT } from "../ui/text.js";
import { showControlPanel } from "../ui/panels.js";
import { setUserState, clearUserState } from "../repositories/usersRepo.js";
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

  // The menu is always available once logged in -- linking a group (and
  // getting the bot made admin there) is only needed for visit tracking
  // specifically, not for managing shops/regions or anything else. An
  // admin who hasn't linked a group yet still sees everything, and
  // Settings already prompts them to link one whenever they go there.
  await showControlPanel(ctx);
}
