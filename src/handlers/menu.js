// The remaining control panel buttons, still placeholders -- we'll build
// out Reports and Agents next. "Do'konlar" (Shops) and "Sozlamalar"
// (Settings) are handled for real in handlers/shops.js and
// handlers/settings.js.
import { isAdmin } from "../auth.js";
import { TEXT } from "../ui/text.js";
import { ack } from "../utils.js";

export function registerMenuHandlers(bot) {
  const sections = ["menu_reports", "menu_agents"];

  for (const callbackData of sections) {
    bot.callbackQuery(callbackData, async (ctx) => {
      await ack(ctx);
      if (!isAdmin(ctx.from.id)) return;

      await ctx.reply(TEXT.menu.comingSoon);
    });
  }
}
