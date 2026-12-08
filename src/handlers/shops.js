// Callback handlers for the "Do'konlar" section: opening the region list,
// paging through it, adding a region, navigating into one, and going back.
import { isAdmin } from "../auth.js";
import { TEXT } from "../ui/text.js";
import { showControlPanel } from "../ui/panels.js";
import { showRegionList, startAddRegion } from "../flows/shopsFlow.js";
import { ack } from "../utils.js";

export function registerShopsHandlers(bot) {
  bot.callbackQuery("menu_shops", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showRegionList(ctx);
  });

  bot.callbackQuery(/^region_page:(\d+)$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showRegionList(ctx, Number(ctx.match[1]));
  });

  bot.callbackQuery("region_add", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await startAddRegion(ctx);
  });

  // Opening a region's shop list isn't built yet -- placeholder for now.
  bot.callbackQuery(/^region:\d+$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await ctx.reply(TEXT.menu.comingSoon);
  });

  bot.callbackQuery("back_to_menu", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showControlPanel(ctx);
  });

  // The page indicator button (e.g. "2/5") does nothing on its own.
  bot.callbackQuery("noop", ack);
}
