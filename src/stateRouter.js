// Routes a plain text message to whatever multi-step flow the sender is
// currently in the middle of (tracked in the users table). Right now the
// only flow is "waiting for the admin password", but future flows (e.g.
// "waiting for the next shop name") plug in here the same way: add a
// case below, a constant in src/states.js, and a handler in src/flows/.
import { States } from "./states.js";
import { getUserState } from "./repositories/usersRepo.js";
import { handlePasswordAttempt } from "./flows/loginFlow.js";
import { handleRegionNameMessage, handleShopNameMessage, handleShopRenameMessage } from "./flows/shopsFlow.js";

export function registerStateRouter(bot) {
  bot.on("message:text", async (ctx) => {
    // State is only ever set from private-chat flows, so ignore group text.
    if (ctx.chat.type !== "private") return;

    const userState = getUserState(ctx.from.id);
    if (!userState) return;

    if (userState.state === States.AWAITING_PASSWORD) {
      await handlePasswordAttempt(ctx);
    } else if (userState.state === States.AWAITING_REGION_NAME) {
      await handleRegionNameMessage(ctx);
    } else if (userState.state === States.AWAITING_SHOP_NAME) {
      await handleShopNameMessage(ctx, userState.data);
    } else if (userState.state === States.AWAITING_SHOP_RENAME) {
      await handleShopRenameMessage(ctx, userState.data);
    }
  });
}
