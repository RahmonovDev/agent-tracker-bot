// /login, /logout, /whoami wiring. All three only work in a private chat
// with the bot. The actual login steps live in flows/loginFlow.js.
import { logout, isAdmin } from "../auth.js";
import { TEXT } from "../ui/text.js";
import { requestPassword } from "../flows/loginFlow.js";

export function registerLoginHandlers(bot) {
  bot.command("login", async (ctx) => {
    if (ctx.chat.type !== "private") {
      await ctx.reply(TEXT.system.privateOnly);
      return;
    }

    await requestPassword(ctx);
  });

  bot.command("logout", async (ctx) => {
    if (ctx.chat.type !== "private") {
      await ctx.reply(TEXT.system.privateOnly);
      return;
    }

    const ok = logout(ctx.from.id);
    await ctx.reply(ok ? TEXT.auth.logoutSuccess : TEXT.auth.logoutNotLoggedIn);
  });

  // Handy for testing: confirms whether the admin session is seeing you
  // as logged in or not.
  bot.command("whoami", async (ctx) => {
    await ctx.reply(isAdmin(ctx.from.id) ? TEXT.auth.whoamiAdmin : TEXT.auth.whoamiNotAdmin);
  });
}
