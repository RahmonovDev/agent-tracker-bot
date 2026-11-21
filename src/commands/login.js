// /login and /logout commands. Both only work in a private chat with the
// bot -- typing the admin password in the group would leak it to everyone.
import { login, logout, isAdmin } from "../auth.js";

export function registerLoginCommands(bot) {
  bot.command("login", async (ctx) => {
    if (ctx.chat.type !== "private") {
      await ctx.reply("Please message me privately to log in.");
      return;
    }

    const password = ctx.match.trim();
    if (!password) {
      await ctx.reply("Usage: /login <password>");
      return;
    }

    const ok = login(ctx.from.id, password);

    // Delete the password message so it doesn't linger in the chat history.
    try {
      await ctx.deleteMessage();
    } catch {
      // Not fatal if this fails (e.g. message already too old to delete).
    }

    await ctx.reply(ok ? "✅ Logged in as admin." : "❌ Wrong password.");
  });

  bot.command("logout", async (ctx) => {
    if (ctx.chat.type !== "private") {
      await ctx.reply("Please message me privately to log out.");
      return;
    }

    logout();
    await ctx.reply("👋 Logged out.");
  });

  // Handy for testing: confirms whether the admin session is seeing you
  // as logged in or not.
  bot.command("whoami", async (ctx) => {
    await ctx.reply(isAdmin(ctx.from.id) ? "You are logged in as admin." : "You are not logged in.");
  });
}
