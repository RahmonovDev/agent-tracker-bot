// /login and /logout commands. Both only work in a private chat with the
// bot. /login doesn't take the password inline -- it asks for it, then
// the state router (src/stateRouter.js) handles whatever the user sends
// next, so the password never has to appear in the command text at all.
import { logout, isAdmin } from "../auth.js";
import { messages } from "../messages.js";
import { setUserState } from "../repositories/userStateRepo.js";
import { States } from "../states.js";

export function registerLoginCommands(bot) {
  bot.command("login", async (ctx) => {
    if (ctx.chat.type !== "private") {
      await ctx.reply(messages.privateOnly);
      return;
    }

    setUserState(ctx.from.id, States.AWAITING_PASSWORD);
    await ctx.reply(messages.loginAskPassword);
  });

  bot.command("logout", async (ctx) => {
    if (ctx.chat.type !== "private") {
      await ctx.reply(messages.privateOnly);
      return;
    }

    const ok = logout(ctx.from.id);
    await ctx.reply(ok ? messages.logoutSuccess : messages.logoutNotLoggedIn);
  });

  // Handy for testing: confirms whether the admin session is seeing you
  // as logged in or not.
  bot.command("whoami", async (ctx) => {
    await ctx.reply(isAdmin(ctx.from.id) ? messages.whoamiAdmin : messages.whoamiNotAdmin);
  });
}
