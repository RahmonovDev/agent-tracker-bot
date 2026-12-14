// Routes a plain text message to whatever multi-step flow the sender is
// currently in the middle of (tracked in the users table). Right now the
// only flow is "waiting for the admin password", but future flows (e.g.
// "waiting for the next shop name") plug in here the same way: add a
// case below, a constant in src/states.js, and a handler in src/flows/.
import { States } from "./states.js";
import { getUserState, clearUserState } from "./repositories/usersRepo.js";
import { isAdmin } from "./auth.js";
import { handlePasswordAttempt } from "./flows/loginFlow.js";
import {
  handleRegionNameMessage,
  handleShopNameMessage,
  handleShopRenameMessage,
  handleRegionRenameMessage,
} from "./flows/shopsFlow.js";
import { handleSummaryTimeMessage } from "./flows/settingsFlow.js";
import { showControlPanel } from "./ui/panels.js";

// Starting one of these flows requires admin (checked by the button that
// starts it), but admin status can change before the reply actually
// arrives -- e.g. the admin logs out mid-flow. Re-check here too, so a
// stale pending action can't still mutate data once they're no longer admin.
const ADMIN_ONLY_STATES = new Set([
  States.AWAITING_REGION_NAME,
  States.AWAITING_SHOP_NAME,
  States.AWAITING_SHOP_RENAME,
  States.AWAITING_REGION_RENAME,
  States.AWAITING_SUMMARY_TIME,
]);

export function registerStateRouter(bot) {
  bot.on("message:text", async (ctx) => {
    // State is only ever set from private-chat flows, so ignore group text.
    if (ctx.chat.type !== "private") return;

    const userState = getUserState(ctx.from.id);
    if (!userState) {
      // Not in the middle of anything -- a logged-in admin typing random
      // text gets the menu instead of silence.
      if (isAdmin(ctx.from.id)) await showControlPanel(ctx);
      return;
    }

    if (ADMIN_ONLY_STATES.has(userState.state) && !isAdmin(ctx.from.id)) {
      clearUserState(ctx.from.id);
      return;
    }

    if (userState.state === States.AWAITING_PASSWORD) {
      await handlePasswordAttempt(ctx);
    } else if (userState.state === States.AWAITING_REGION_NAME) {
      await handleRegionNameMessage(ctx);
    } else if (userState.state === States.AWAITING_SHOP_NAME) {
      await handleShopNameMessage(ctx, userState.data);
    } else if (userState.state === States.AWAITING_SHOP_RENAME) {
      await handleShopRenameMessage(ctx, userState.data);
    } else if (userState.state === States.AWAITING_REGION_RENAME) {
      await handleRegionRenameMessage(ctx, userState.data);
    } else if (userState.state === States.AWAITING_SUMMARY_TIME) {
      await handleSummaryTimeMessage(ctx);
    }
  });
}
