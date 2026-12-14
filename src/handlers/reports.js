// Callback handlers for the "Hisobotlar" section.
import { isAdmin } from "../auth.js";
import { showReportsOverview, showAgentDetail } from "../flows/reportsFlow.js";
import { ack } from "../utils.js";

export function registerReportsHandlers(bot) {
  bot.callbackQuery("menu_reports", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showReportsOverview(ctx);
  });

  bot.callbackQuery(/^reports_date:(\d{4}-\d{2}-\d{2})$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showReportsOverview(ctx, ctx.match[1]);
  });

  bot.callbackQuery(/^agents_page:(\d{4}-\d{2}-\d{2}):(\d+)$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showReportsOverview(ctx, ctx.match[1], Number(ctx.match[2]));
  });

  bot.callbackQuery(/^agent:(\d+):(\d{4}-\d{2}-\d{2})$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showAgentDetail(ctx, Number(ctx.match[1]), ctx.match[2]);
  });

  bot.callbackQuery("back_to_reports", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showReportsOverview(ctx);
  });
}
