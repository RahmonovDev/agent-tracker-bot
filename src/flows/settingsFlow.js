// The "Sozlamalar" section: linking the agents' group. There's no text
// input here -- linking happens automatically when Telegram tells us the
// bot was added to a group (see handlers/group.js); this file just
// drives the screens.
import { showSettingsPanel, showGroupChangeConfirm } from "../ui/panels.js";
import { clearLinkedGroup } from "../repositories/groupRepo.js";

export { showSettingsPanel };

/** Shows the "are you sure you want to replace the linked group?" screen. */
export async function requestGroupChange(ctx) {
  await showGroupChangeConfirm(ctx);
}

/**
 * Unlinks the current group once the admin confirms, then shows Settings
 * again -- its unlinked view already says to add the bot to a group, so
 * there's no need for a separate confirmation message too.
 */
export async function confirmGroupChange(ctx) {
  clearLinkedGroup();
  await showSettingsPanel(ctx);
}
