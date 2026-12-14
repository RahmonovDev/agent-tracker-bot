// "Show this whole screen" functions: text + keyboard together. Each one
// edits the current message in place when reached via a button, or sends
// a fresh message otherwise (see utils.js showPanel).
import { TEXT } from "./text.js";
import {
  controlPanelKeyboard,
  regionsKeyboard,
  shopsKeyboard,
  shopDetailKeyboard,
  shopDeleteConfirmKeyboard,
  regionDeleteConfirmKeyboard,
  settingsKeyboard,
  groupChangeConfirmKeyboard,
  reportsKeyboard,
} from "./keyboards.js";
import { showPanel } from "../utils.js";
import { listRegions, getRegionById } from "../repositories/regionsRepo.js";
import { listShopsByRegion, getShopById, countActiveShopsByRegion } from "../repositories/shopsRepo.js";
import { getLinkedGroup } from "../repositories/groupRepo.js";
import { getRegionProgress, getAgentProgress } from "../repositories/reportsRepo.js";
import { todayInTashkent } from "../dateUtils.js";

/** The admin's main menu, shown after /login succeeds. */
export async function showControlPanel(ctx) {
  await showPanel(ctx, TEXT.menu.title, { reply_markup: controlPanelKeyboard() });
}

/** The region list, reached via the "Do'konlar" button. */
export async function showRegionList(ctx, page = 1) {
  const regions = listRegions();
  await showPanel(ctx, TEXT.shops.regionsTitle, { reply_markup: regionsKeyboard(regions, page) });
}

/**
 * The shop list for one region, reached by tapping a region.
 * @returns {boolean} false if the region no longer exists.
 */
export async function showShopList(ctx, regionId, page = 1) {
  const region = getRegionById(regionId);
  if (!region) {
    await ctx.reply(TEXT.shops.regionNotFound);
    await showRegionList(ctx);
    return false;
  }

  const shops = listShopsByRegion(regionId);
  await showPanel(ctx, TEXT.shops.shopsTitle(region.name), { reply_markup: shopsKeyboard(shops, regionId, page) });
  return true;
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

/** The "are you sure?" screen before deleting a region. */
export async function showRegionDeleteConfirm(ctx, regionId) {
  const region = getRegionById(regionId);
  if (!region) {
    await ctx.reply(TEXT.shops.regionNotFound);
    return false;
  }

  const shopCount = countActiveShopsByRegion(regionId);
  await showPanel(ctx, TEXT.shops.confirmDeleteRegion(region.name, shopCount), {
    reply_markup: regionDeleteConfirmKeyboard(region),
  });
  return true;
}

/** The Settings screen, reached via the "Sozlamalar" button. */
export async function showSettingsPanel(ctx) {
  const group = getLinkedGroup();
  let text;
  if (!group) {
    text = TEXT.group.onboardingPrompt;
  } else if (!group.isAdmin) {
    text = TEXT.group.awaitingAdminPrompt(group.title);
  } else {
    text = TEXT.group.linkedTitle(group.title);
  }

  await showPanel(ctx, text, { reply_markup: settingsKeyboard(group, ctx.me.username) });
}

/** The "are you sure?" screen before replacing the linked group. */
export async function showGroupChangeConfirm(ctx) {
  const group = getLinkedGroup();
  if (!group) {
    await showSettingsPanel(ctx);
    return;
  }

  await showPanel(ctx, TEXT.group.confirmChangeGroup(group.title), { reply_markup: groupChangeConfirmKeyboard() });
}

/** The Reports overview: today's region progress and each agent's shop count. */
export async function showReportsOverview(ctx) {
  const visitDate = todayInTashkent();
  const regions = getRegionProgress(visitDate);
  const agents = getAgentProgress(visitDate);

  const regionsText = regions.length
    ? regions.map((r) => TEXT.reports.regionLine(r.regionName, r.visitedShops, r.totalShops)).join("\n")
    : TEXT.reports.noRegions;
  const agentsText = agents.length
    ? agents.map((a) => TEXT.reports.agentLine(a.agentName, a.visitedShops)).join("\n")
    : TEXT.reports.noAgents;

  const text = `${TEXT.reports.title}\n\n${regionsText}\n\n${agentsText}`;
  await showPanel(ctx, text, { reply_markup: reportsKeyboard() });
}
