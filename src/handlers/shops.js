// Callback handlers for the "Do'konlar" section: regions, the shops
// within each one, paging, adding, and navigating back.
import { isAdmin } from "../auth.js";
import { showControlPanel } from "../ui/panels.js";
import {
  showRegionList,
  showShopList,
  showShopDetail,
  startAddRegion,
  startAddShop,
  startRenameShop,
  startRenameRegion,
  requestDeleteShop,
  deleteShopConfirmed,
  requestDeleteRegion,
  deleteRegionConfirmed,
  cancelPrompt,
} from "../flows/shopsFlow.js";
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

  bot.callbackQuery(/^region:(\d+)$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showShopList(ctx, Number(ctx.match[1]));
  });

  bot.callbackQuery(/^shop_page:(\d+):(\d+)$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showShopList(ctx, Number(ctx.match[1]), Number(ctx.match[2]));
  });

  bot.callbackQuery(/^shop_add:(\d+)$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await startAddShop(ctx, Number(ctx.match[1]));
  });

  bot.callbackQuery(/^shop:(\d+)$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showShopDetail(ctx, Number(ctx.match[1]));
  });

  bot.callbackQuery(/^shop_rename:(\d+)$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await startRenameShop(ctx, Number(ctx.match[1]));
  });

  bot.callbackQuery(/^shop_delete:(\d+)$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await requestDeleteShop(ctx, Number(ctx.match[1]));
  });

  bot.callbackQuery(/^shop_delete_confirm:(\d+)$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await deleteShopConfirmed(ctx, Number(ctx.match[1]));
  });

  bot.callbackQuery(/^region_rename:(\d+)$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await startRenameRegion(ctx, Number(ctx.match[1]));
  });

  bot.callbackQuery(/^region_delete:(\d+)$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await requestDeleteRegion(ctx, Number(ctx.match[1]));
  });

  bot.callbackQuery(/^region_delete_confirm:(\d+)$/, async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await deleteRegionConfirmed(ctx, Number(ctx.match[1]));
  });

  bot.callbackQuery("back_to_regions", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showRegionList(ctx);
  });

  bot.callbackQuery("back_to_menu", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showControlPanel(ctx);
  });

  bot.callbackQuery("cancel_prompt", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await cancelPrompt(ctx);
  });

  // The page indicator button (e.g. "2/5") does nothing on its own.
  bot.callbackQuery("noop", ack);
}
