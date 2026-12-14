// Callback handlers for the "Hisobotlar" section.
import { isAdmin } from "../auth.js";
import { showReportsOverview } from "../flows/reportsFlow.js";
import { ack } from "../utils.js";

export function registerReportsHandlers(bot) {
  bot.callbackQuery("menu_reports", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showReportsOverview(ctx);
  });
}
