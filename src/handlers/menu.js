// "Hisobotlar" (Reports) is still a placeholder -- we'll build it out
// next. "Do'konlar" (Shops) and "Sozlamalar" (Settings) are handled for
// real in handlers/shops.js and handlers/settings.js.
import { isAdmin } from "../auth.js";
import { TEXT } from "../ui/text.js";
import { ack } from "../utils.js";

export function registerMenuHandlers(bot) {
  bot.callbackQuery("menu_reports", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await ctx.reply(TEXT.menu.comingSoon);
  });
}
