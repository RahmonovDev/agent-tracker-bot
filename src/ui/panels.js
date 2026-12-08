// "Show this whole screen" functions: text + keyboard together. Each one
// edits the current message in place when reached via a button, or sends
// a fresh message otherwise (see utils.js showPanel).
import { TEXT } from "./text.js";
import { controlPanelKeyboard, regionsKeyboard, shopsKeyboard } from "./keyboards.js";
import { showPanel } from "../utils.js";
import { listRegions } from "../repositories/regionsRepo.js";
import { listShopsByRegion } from "../repositories/shopsRepo.js";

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
