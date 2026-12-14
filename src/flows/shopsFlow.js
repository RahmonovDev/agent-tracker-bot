// The "Do'konlar" section: regions, and the shops within each one.
import { TEXT } from "../ui/text.js";
import {
  showRegionList,
  showShopList,
  showShopDetail,
  showShopDeleteConfirm,
  showRegionDeleteConfirm,
  showSettingsPanel,
} from "../ui/panels.js";
import { cancelKeyboard } from "../ui/keyboards.js";
import { listRegions, addRegion, getRegionById, renameRegion, deleteRegion } from "../repositories/regionsRepo.js";
import {
  listShopsByRegion,
  addShop,
  getShopById,
  renameShop,
  deleteShop,
  softDeleteShopsByRegion,
} from "../repositories/shopsRepo.js";
import { setUserState, clearUserState, getUserState } from "../repositories/usersRepo.js";
import { States } from "../states.js";
import { splitLines, showPanel } from "../utils.js";

export { showRegionList, showShopList, showShopDetail };

/** Starts the "add region" flow: edits the region list into a prompt and waits for the reply. */
export async function startAddRegion(ctx) {
  setUserState(ctx.from.id, States.AWAITING_REGION_NAME);
  await showPanel(ctx, TEXT.shops.promptRegionName, { reply_markup: cancelKeyboard() });
}

/**
 * Handles the message sent while AWAITING_REGION_NAME. One name per line,
 * so pasting a list adds them all at once. Names that already exist
 * (case-insensitive) are skipped rather than duplicated.
 */
export async function handleRegionNameMessage(ctx) {
  const names = splitLines(ctx.message.text);
  clearUserState(ctx.from.id);

  if (names.length === 0) {
    await ctx.reply(TEXT.shops.nameEmpty);
    return;
  }

  const existingNames = new Set(listRegions().map((region) => region.name.toLowerCase()));
  let addedCount = 0;

  for (const name of names) {
    const key = name.toLowerCase();
    if (existingNames.has(key)) continue;

    addRegion(name);
    existingNames.add(key);
    addedCount++;
  }

  await ctx.reply(TEXT.shops.regionsAdded(addedCount, names.length));
  await showRegionList(ctx);
}

/** Starts the "add shop" flow for one region: edits the shop list into a prompt and waits. */
export async function startAddShop(ctx, regionId) {
  setUserState(ctx.from.id, States.AWAITING_SHOP_NAME, { regionId });
  await showPanel(ctx, TEXT.shops.promptShopName, { reply_markup: cancelKeyboard() });
}

/**
 * Handles the message sent while AWAITING_SHOP_NAME. Same mass-add and
 * duplicate-skipping behavior as regions, scoped to one region.
 */
export async function handleShopNameMessage(ctx, { regionId }) {
  const names = splitLines(ctx.message.text);
  clearUserState(ctx.from.id);

  if (names.length === 0) {
    await ctx.reply(TEXT.shops.nameEmpty);
    return;
  }

  const existingNames = new Set(listShopsByRegion(regionId).map((shop) => shop.name.toLowerCase()));
  let addedCount = 0;

  for (const name of names) {
    const key = name.toLowerCase();
    if (existingNames.has(key)) continue;

    addShop(regionId, name);
    existingNames.add(key);
    addedCount++;
  }

  await ctx.reply(TEXT.shops.shopsAdded(addedCount, names.length));
  await showShopList(ctx, regionId);
}

/** Starts the "rename shop" flow: edits the shop's detail screen into a prompt and waits. */
export async function startRenameShop(ctx, shopId) {
  setUserState(ctx.from.id, States.AWAITING_SHOP_RENAME, { shopId });
  await showPanel(ctx, TEXT.shops.promptShopRename, { reply_markup: cancelKeyboard() });
}

/** Starts the "rename region" flow: edits the region's shop list into a prompt and waits. */
export async function startRenameRegion(ctx, regionId) {
  setUserState(ctx.from.id, States.AWAITING_REGION_RENAME, { regionId });
  await showPanel(ctx, TEXT.shops.promptRegionRename, { reply_markup: cancelKeyboard() });
}

/** Handles the new name sent while AWAITING_REGION_RENAME. */
export async function handleRegionRenameMessage(ctx, { regionId }) {
  const name = ctx.message.text.trim();
  clearUserState(ctx.from.id);

  if (!name) {
    await ctx.reply(TEXT.shops.nameEmpty);
    return;
  }

  if (!getRegionById(regionId)) {
    await ctx.reply(TEXT.shops.regionNotFound);
    return;
  }

  renameRegion(regionId, name);
  await ctx.reply(TEXT.shops.regionRenamed);
  await showShopList(ctx, regionId);
}

/** Cancels whichever "type a name" prompt is pending and goes back to where it was started from. */
export async function cancelPrompt(ctx) {
  const userState = getUserState(ctx.from.id);
  clearUserState(ctx.from.id);

  if (userState?.state === States.AWAITING_SHOP_NAME) {
    await showShopList(ctx, userState.data.regionId);
  } else if (userState?.state === States.AWAITING_SHOP_RENAME) {
    await showShopDetail(ctx, userState.data.shopId);
  } else if (userState?.state === States.AWAITING_REGION_RENAME) {
    await showShopList(ctx, userState.data.regionId);
  } else if (userState?.state === States.AWAITING_SUMMARY_TIME) {
    await showSettingsPanel(ctx);
  } else {
    await showRegionList(ctx);
  }
}

/** Handles the new name sent while AWAITING_SHOP_RENAME. */
export async function handleShopRenameMessage(ctx, { shopId }) {
  const name = ctx.message.text.trim();
  clearUserState(ctx.from.id);

  if (!name) {
    await ctx.reply(TEXT.shops.nameEmpty);
    return;
  }

  if (!getShopById(shopId)) {
    await ctx.reply(TEXT.shops.shopNotFound);
    return;
  }

  renameShop(shopId, name);
  await ctx.reply(TEXT.shops.shopRenamed);
  await showShopDetail(ctx, shopId);
}

/** Shows the "are you sure?" screen before deleting a shop. */
export async function requestDeleteShop(ctx, shopId) {
  await showShopDeleteConfirm(ctx, shopId);
}

/** Actually deletes the shop once the admin confirmed. */
export async function deleteShopConfirmed(ctx, shopId) {
  const shop = getShopById(shopId);
  if (!shop) {
    await ctx.reply(TEXT.shops.shopNotFound);
    return;
  }

  deleteShop(shopId);
  await ctx.reply(TEXT.shops.shopDeleted);
  await showShopList(ctx, shop.region_id);
}

/** Shows the "are you sure?" screen before deleting a region. */
export async function requestDeleteRegion(ctx, regionId) {
  await showRegionDeleteConfirm(ctx, regionId);
}

/** Actually deletes the region once the admin confirmed, taking its shops down with it. */
export async function deleteRegionConfirmed(ctx, regionId) {
  if (!getRegionById(regionId)) {
    await ctx.reply(TEXT.shops.regionNotFound);
    return;
  }

  softDeleteShopsByRegion(regionId);
  deleteRegion(regionId);
  await ctx.reply(TEXT.shops.regionDeleted);
  await showRegionList(ctx);
}
