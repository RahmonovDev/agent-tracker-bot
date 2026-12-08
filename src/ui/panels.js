// "Show this whole screen" functions: text + keyboard together. Each one
// edits the current message in place when reached via a button, or sends
// a fresh message otherwise (see utils.js showPanel).
import { TEXT } from "./text.js";
import { controlPanelKeyboard, regionsKeyboard, shopsKeyboard, shopDetailKeyboard, shopDeleteConfirmKeyboard } from "./keyboards.js";
import { showPanel } from "../utils.js";
import { listRegions } from "../repositories/regionsRepo.js";
import { listShopsByRegion, getShopById } from "../repositories/shopsRepo.js";

/** The admin's main menu, shown after /login succeeds. */
export async function showControlPanel(ctx) {
  await showPanel(ctx, TEXT.menu.title, { reply_markup: controlPanelKeyboard() });
}

/** The region list, reached via the "Do'konlar" button. */
export async function showRegionList(ctx, page = 1) {
  const regions = listRegions();
  await showPanel(ctx, TEXT.shops.regionsTitle, { reply_markup: regionsKeyboard(regions, page) });
}

/** The shop list for one region, reached by tapping a region. */
export async function showShopList(ctx, regionId, page = 1) {
  const shops = listShopsByRegion(regionId);
  await showPanel(ctx, TEXT.shops.shopsTitle, { reply_markup: shopsKeyboard(shops, regionId, page) });
}

/**
 * One shop's detail screen, reached by tapping a shop.
 * @returns {boolean} false if the shop no longer exists.
 */
export async function showShopDetail(ctx, shopId) {
  const shop = getShopById(shopId);
  if (!shop) {
    await ctx.reply(TEXT.shops.shopNotFound);
    return false;
  }

  await showPanel(ctx, TEXT.shops.shopDetailTitle(shop.name), { reply_markup: shopDetailKeyboard(shop) });
  return true;
}

/** The "are you sure?" screen before deleting a shop. */
export async function showShopDeleteConfirm(ctx, shopId) {
  const shop = getShopById(shopId);
  if (!shop) {
    await ctx.reply(TEXT.shops.shopNotFound);
    return false;
  }

  await showPanel(ctx, TEXT.shops.confirmDeleteShop(shop.name), { reply_markup: shopDeleteConfirmKeyboard(shop) });
  return true;
}
