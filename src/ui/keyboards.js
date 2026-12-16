// Builds InlineKeyboard objects. Nothing here sends anything -- that's
// ui/panels.js's job.
import { InlineKeyboard } from "grammy";
import { TEXT } from "./text.js";
import { PAGE_SIZE } from "../constants.js";
import { shiftDate, formatDateLabel, todayInTashkent } from "../dateUtils.js";

export function controlPanelKeyboard() {
  return new InlineKeyboard()
    .text(TEXT.menu.shops, "menu_shops")
    .text(TEXT.menu.reports, "menu_reports")
    .row()
    .text(TEXT.menu.settings, "menu_settings");
}

/**
 * Slices a list down to one page.
 * @returns {{ pageItems: any[], page: number, totalPages: number }}
 */
export function paginate(items, page) {
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const clampedPage = Math.min(Math.max(page, 1), totalPages);
  const start = (clampedPage - 1) * PAGE_SIZE;
  return { pageItems: items.slice(start, start + PAGE_SIZE), page: clampedPage, totalPages };
}

/** Adds the given items to the keyboard, two per row. */
function addItemsGrid(keyboard, items, itemCallback) {
  for (let i = 0; i < items.length; i += 2) {
    keyboard.text(items[i].name, itemCallback(items[i]));
    if (items[i + 1]) keyboard.text(items[i + 1].name, itemCallback(items[i + 1]));
    keyboard.row();
  }
}

/** Adds a "◀️ Oldingi · 2/5 · Keyingi ▶️" row, but only if there's more than one page. */
function addPageNavRow(keyboard, page, totalPages, pageCallback) {
  if (totalPages <= 1) return;

  if (page > 1) keyboard.text(TEXT.buttons.prevPage, pageCallback(page - 1));
  keyboard.text(`${page}/${totalPages}`, "noop");
  if (page < totalPages) keyboard.text(TEXT.buttons.nextPage, pageCallback(page + 1));
  keyboard.row();
}

/** The region list screen: a paginated grid, "add region", then "back". */
export function regionsKeyboard(regions, page) {
  const { pageItems, page: currentPage, totalPages } = paginate(regions, page);

  const keyboard = new InlineKeyboard();
  addItemsGrid(keyboard, pageItems, (region) => `region:${region.id}`);
  addPageNavRow(keyboard, currentPage, totalPages, (p) => `region_page:${p}`);
  keyboard.text(TEXT.shops.addRegion, "region_add").row();
  keyboard.text(TEXT.buttons.back, "back_to_menu");

  return keyboard;
}

/**
 * The shop list screen for one region: a paginated grid, "add shop",
 * then rename/delete for the region itself, then "back".
 */
export function shopsKeyboard(shops, regionId, page) {
  const { pageItems, page: currentPage, totalPages } = paginate(shops, page);

  const keyboard = new InlineKeyboard();
  addItemsGrid(keyboard, pageItems, (shop) => `shop:${shop.id}`);
  addPageNavRow(keyboard, currentPage, totalPages, (p) => `shop_page:${regionId}:${p}`);
  keyboard.text(TEXT.shops.addShop, `shop_add:${regionId}`).row();
  keyboard.text(TEXT.buttons.rename, `region_rename:${regionId}`).text(TEXT.buttons.delete, `region_delete:${regionId}`).row();
  keyboard.text(TEXT.buttons.back, "back_to_regions");

  return keyboard;
}

/** One shop's detail screen: rename, delete, or go back to its shop list. */
export function shopDetailKeyboard(shop) {
  return new InlineKeyboard()
    .text(TEXT.buttons.rename, `shop_rename:${shop.id}`)
    .row()
    .text(TEXT.buttons.delete, `shop_delete:${shop.id}`)
    .row()
    .text(TEXT.buttons.back, `region:${shop.region_id}`);
}

/** Confirms deleting a shop. Cancel goes back to the same detail screen. */
export function shopDeleteConfirmKeyboard(shop) {
  return new InlineKeyboard()
    .text(TEXT.buttons.confirmDelete, `shop_delete_confirm:${shop.id}`)
    .row()
    .text(TEXT.buttons.cancel, `shop:${shop.id}`);
}

/** Shown on a "type a name" prompt, so there's a way back without typing anything. */
export function cancelKeyboard() {
  return new InlineKeyboard().text(TEXT.buttons.cancelPrompt, "cancel_prompt");
}

/** Confirms deleting a region. Cancel goes back to its shop list screen. */
export function regionDeleteConfirmKeyboard(region) {
  return new InlineKeyboard()
    .text(TEXT.buttons.confirmDelete, `region_delete_confirm:${region.id}`)
    .row()
    .text(TEXT.buttons.cancel, `region:${region.id}`);
}

/**
 * Opens Telegram's own "choose a group" picker and adds this bot to
 * whichever one the admin selects, carrying a one-time linking token
 * through the deep link (see groupLinking.js) -- that's how
 * handlers/group.js tells a real linking attempt apart from a stranger
 * adding the bot somewhere, no matter who actually tapped this button.
 */
export function addToGroupKeyboard(botUsername, token) {
  return new InlineKeyboard().url(TEXT.group.addToGroupButton, `https://t.me/${botUsername}?startgroup=${token}`);
}

/** The Settings screen: differs depending on whether a group is linked yet. */
export function settingsKeyboard(group, botUsername, token) {
  const keyboard = group
    ? new InlineKeyboard().text(TEXT.group.changeGroup, "group_change").row()
    : addToGroupKeyboard(botUsername, token).row();

  return keyboard.text(TEXT.group.changeSummaryTime, "change_summary_time").row().text(TEXT.buttons.back, "back_to_menu");
}

/** Confirms replacing the linked group. Cancel goes back to the Settings screen. */
export function groupChangeConfirmKeyboard() {
  return new InlineKeyboard()
    .text(TEXT.group.confirmChangeGroupButton, "group_change_confirm")
    .row()
    .text(TEXT.buttons.cancel, "menu_settings");
}

/**
 * Lets the agent who posted the photos confirm which shop they meant
 * (shown even for a single match, so a confident-but-wrong fuzzy match
 * still needs the agent's OK), plus a "none of these" way out for a
 * mistyped caption. The sender's id rides along in the callback data so
 * handlers/visits.js can reject taps from anyone else in the group.
 */
export function shopPickKeyboard(shops, senderId) {
  const keyboard = new InlineKeyboard();
  for (const shop of shops) {
    keyboard.text(shop.name, `visit_pick:${senderId}:${shop.id}`).row();
  }
  keyboard.text(TEXT.buttons.noneOfThese, `visit_pick_none:${senderId}`);
  return keyboard;
}

/**
 * Adds a "◀️ · DD.MM.YYYY · ▶️" row, omitting "▶️" once the date reaches
 * today. `dateCallback(newDate)` builds the callback data for whichever
 * arrow was pressed.
 */
function addDateNavRow(keyboard, visitDate, dateCallback) {
  keyboard.text(TEXT.buttons.prevPage, dateCallback(shiftDate(visitDate, -1)));
  keyboard.text(formatDateLabel(visitDate), "noop");
  if (visitDate < todayInTashkent()) {
    keyboard.text(TEXT.buttons.nextPage, dateCallback(shiftDate(visitDate, 1)));
  }
  keyboard.row();
}

/**
 * The Reports overview: every agent as a button (their shop count for
 * that day on each, no pagination -- the list is short enough to show
 * in full), then switch days, then "back".
 */
export function agentListKeyboard(agents, visitDate) {
  const items = agents.map((a) => ({ id: a.agentId, name: TEXT.reports.agentButtonLabel(a.agentName, a.visitedShops) }));

  const keyboard = new InlineKeyboard();
  addItemsGrid(keyboard, items, (item) => `agent:${item.id}:${visitDate}`);
  addDateNavRow(keyboard, visitDate, (date) => `reports_date:${date}`);
  keyboard.text(TEXT.buttons.back, "back_to_menu");

  return keyboard;
}

/** One agent's detail screen: switch days, then back to the Reports overview. */
export function agentDetailKeyboard(agentId, visitDate) {
  const keyboard = new InlineKeyboard();
  addDateNavRow(keyboard, visitDate, (date) => `agent:${agentId}:${date}`);
  keyboard.text(TEXT.buttons.back, "back_to_reports");
  return keyboard;
}
