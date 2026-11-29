// /login and /logout commands. Both only work in a private chat with the
// bot -- typing the admin password in the group would leak it to everyone.
import { login, logout, isAdmin } from "../auth.js";
import { messages } from "../messages.js";

export function registerLoginCommands(bot) {
  bot.command("login", async (ctx) => {
    if (ctx.chat.type !== "private") {
      await ctx.reply(messages.privateOnly);
      return;
    }

    const password = ctx.match.trim();
    if (!password) {
      await ctx.reply(messages.loginUsage);
      return;
    }

    const ok = login(ctx.from.id, password);

    // Delete the password message so it doesn't linger in the chat history.
    try {
      await ctx.deleteMessage();
    } catch {
      // Not fatal if this fails (e.g. message already too old to delete).
    }

    await ctx.reply(ok ? messages.loginSuccess : messages.loginWrongPassword);
  });

  bot.command("logout", async (ctx) => {
    if (ctx.chat.type !== "private") {
      await ctx.reply(messages.privateOnly);
      return;
    }

    logout();
    await ctx.reply(messages.logoutSuccess);
  });

  // Handy for testing: confirms whether the admin session is seeing you
  // as logged in or not.
  bot.command("whoami", async (ctx) => {
    await ctx.reply(isAdmin(ctx.from.id) ? messages.whoamiAdmin : messages.whoamiNotAdmin);
  });
}
