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
  agentListKeyboard,
  agentDetailKeyboard,
} from "./keyboards.js";
import { showPanel, buildMessageLink, escapeHtml } from "../utils.js";
import { listRegions, getRegionById } from "../repositories/regionsRepo.js";
import { listShopsByRegion, getShopById, countActiveShopsByRegion } from "../repositories/shopsRepo.js";
import { getLinkedGroup, getSummaryTime } from "../repositories/groupRepo.js";
import { createLinkToken } from "../groupLinking.js";
import { getRegionProgress, getAgentProgress, getAgentVisitsOnDate } from "../repositories/reportsRepo.js";
import { getAgent } from "../repositories/agentsRepo.js";
import { todayInTashkent, formatDateLabel, formatTimeInTashkent } from "../dateUtils.js";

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
  let token;
  if (!group) {
    text = TEXT.group.onboardingPrompt;
    token = createLinkToken(ctx.from.id);
  } else if (!group.isAdmin) {
    text = TEXT.group.awaitingAdminPrompt(group.title);
  } else {
    text = TEXT.group.linkedTitle(group.title);
  }

  text += `\n\n${TEXT.group.summaryTimeLine(getSummaryTime())}`;
  await showPanel(ctx, text, { reply_markup: settingsKeyboard(group, ctx.me.username, token) });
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

/**
 * The Reports overview: a day's region progress as text (switchable via
 * the date-nav row), then every agent as a tappable button (their shop
 * count for that same day on the label) leading to that agent's detail
 * screen.
 */
export async function showReportsOverview(ctx, visitDate = todayInTashkent()) {
  const regions = getRegionProgress(visitDate);
  const agents = getAgentProgress(visitDate);
  const visitedRegions = regions.filter((r) => r.visitedShops > 0);

  const regionsText = !regions.length
    ? TEXT.reports.noRegions
    : visitedRegions.length
      ? `${TEXT.reports.regionsIntro}\n` +
        visitedRegions.map((r) => TEXT.reports.regionLine(r.regionName, r.visitedShops, r.totalShops)).join("\n")
      : TEXT.reports.noVisitsOnDate;
  const agentsText = agents.length ? TEXT.reports.agentsIntro : TEXT.reports.noAgents;

  const text = `${TEXT.reports.title(formatDateLabel(visitDate))}\n\n${regionsText}\n\n${agentsText}`;
  await showPanel(ctx, text, { reply_markup: agentListKeyboard(agents, visitDate) });
}

/**
 * One agent's visits on one day, reached by tapping their name in the
 * Reports overview. The date-nav buttons re-render this same screen for
 * a different day. Uses HTML formatting so each visit's link can be a
 * short "🔗 Rasm" instead of a long raw URL -- agent.name and shopName
 * come from Telegram display names / admin-typed shop names, so they're
 * escaped before going into the HTML text.
 * @returns {boolean} false if the agent no longer exists.
 */
export async function showAgentDetail(ctx, agentId, visitDate) {
  const agent = getAgent(agentId);
  if (!agent) {
    await ctx.reply(TEXT.reports.agentNotFound);
    return false;
  }

  const visits = getAgentVisitsOnDate(agentId, visitDate);
  const visitsText = visits.length
    ? visits
        .map((v) =>
          TEXT.reports.visitLine(
            escapeHtml(v.shopName),
            formatTimeInTashkent(v.createdAt),
            buildMessageLink(v.chatId, v.messageId)
          )
        )
        .join("\n\n")
    : TEXT.reports.noVisitsOnDate;

  const text = `${TEXT.reports.agentDetailTitle(escapeHtml(agent.name), formatDateLabel(visitDate))}\n\n${visitsText}`;
  await showPanel(ctx, text, { reply_markup: agentDetailKeyboard(agentId, visitDate), parse_mode: "HTML" });
  return true;
}
