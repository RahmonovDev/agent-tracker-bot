// The "Do'konlar" section: regions, and (later) the shops within each one.
import { TEXT } from "../ui/text.js";
import { showRegionList } from "../ui/panels.js";
import { addRegion } from "../repositories/regionsRepo.js";
import { setUserState, clearUserState } from "../repositories/usersRepo.js";
import { States } from "../states.js";

export { showRegionList };

/** Starts the "add region" flow: asks for a name and waits for the reply. */
export async function startAddRegion(ctx) {
  setUserState(ctx.from.id, States.AWAITING_REGION_NAME);
  await ctx.reply(TEXT.shops.promptRegionName);
}

/** Handles the name the user sends while AWAITING_REGION_NAME. */
export async function handleRegionNameMessage(ctx) {
  const name = ctx.message.text.trim();
  clearUserState(ctx.from.id);

  if (!name) {
    await ctx.reply(TEXT.shops.nameEmpty);
    return;
  }

  addRegion(name);
  await ctx.reply(TEXT.shops.regionAdded);
  await showRegionList(ctx);
}
