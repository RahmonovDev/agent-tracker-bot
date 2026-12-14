// /login and /logout wiring. Both only work in a private chat with the
// bot. The actual login steps live in flows/loginFlow.js.
import { logout, isAdmin } from "../auth.js";
import { TEXT } from "../ui/text.js";
import { requestPassword } from "../flows/loginFlow.js";

export function registerLoginHandlers(bot) {
  bot.command("login", async (ctx) => {
    if (ctx.chat.type !== "private") {
      await ctx.reply(TEXT.system.privateOnly);
      return;
    }

    if (isAdmin(ctx.from.id)) {
      await ctx.reply(TEXT.auth.alreadyLoggedIn);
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
}
