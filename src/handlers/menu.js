// The four control panel buttons. Each is a placeholder for now -- we'll
// build out Shops, Reports, Settings, and Agents one at a time.
import { isAdmin } from "../auth.js";
import { TEXT } from "../ui/text.js";
import { ack } from "../utils.js";

export function registerMenuHandlers(bot) {
  const sections = ["menu_shops", "menu_reports", "menu_settings", "menu_agents"];

  for (const callbackData of sections) {
    bot.callbackQuery(callbackData, async (ctx) => {
      await ack(ctx);
      if (!isAdmin(ctx.from.id)) return;

      await ctx.reply(TEXT.menu.comingSoon);
    });
  }
}
