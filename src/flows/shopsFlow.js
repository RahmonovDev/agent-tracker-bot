// The "Do'konlar" section: regions, and (later) the shops within each one.
import { TEXT } from "../ui/text.js";
import { showRegionList } from "../ui/panels.js";
import { listRegions, addRegion } from "../repositories/regionsRepo.js";
import { setUserState, clearUserState } from "../repositories/usersRepo.js";
import { States } from "../states.js";
import { splitLines } from "../utils.js";

export { showRegionList };

/** Starts the "add region" flow: asks for a name and waits for the reply. */
export async function startAddRegion(ctx) {
  setUserState(ctx.from.id, States.AWAITING_REGION_NAME);
  await ctx.reply(TEXT.shops.promptRegionName);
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
