// The remaining control panel buttons, still placeholders -- we'll build
// out Reports, Settings, and Agents one at a time. "Do'konlar" (Shops) is
// handled for real in handlers/shops.js.
import { isAdmin } from "../auth.js";
import { TEXT } from "../ui/text.js";
import { ack } from "../utils.js";

export function registerMenuHandlers(bot) {
  const sections = ["menu_reports", "menu_settings", "menu_agents"];

  for (const callbackData of sections) {
    bot.callbackQuery(callbackData, async (ctx) => {
      await ack(ctx);
      if (!isAdmin(ctx.from.id)) return;

      await ctx.reply(TEXT.menu.comingSoon);
    });
  }
}
