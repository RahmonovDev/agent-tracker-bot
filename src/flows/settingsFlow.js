// The "Sozlamalar" section: linking the agents' group, and the daily
// evening-summary send time. Linking the group happens automatically
// when Telegram tells us the bot was added to one (see
// handlers/group.js) -- the only text prompt in this file is for the
// summary time.
import { TEXT } from "../ui/text.js";
import { showSettingsPanel, showGroupChangeConfirm } from "../ui/panels.js";
import { cancelKeyboard } from "../ui/keyboards.js";
import { getLinkedGroup, clearLinkedGroup, setSummaryTime } from "../repositories/groupRepo.js";
import { setUserState, clearUserState } from "../repositories/usersRepo.js";
import { States } from "../states.js";
import { showPanel } from "../utils.js";
import { scheduleEveningSummary } from "../jobs/eveningSummary.js";

export { showSettingsPanel };

const SUMMARY_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Starts the "change summary time" flow: edits Settings into a prompt and waits for the reply. */
export async function startChangeSummaryTime(ctx) {
  setUserState(ctx.from.id, States.AWAITING_SUMMARY_TIME);
  await showPanel(ctx, TEXT.group.promptSummaryTime, { reply_markup: cancelKeyboard() });
}

/** Handles the message sent while AWAITING_SUMMARY_TIME. */
export async function handleSummaryTimeMessage(ctx) {
  const time = ctx.message.text.trim();
  clearUserState(ctx.from.id);

  if (!SUMMARY_TIME_PATTERN.test(time)) {
    await ctx.reply(TEXT.group.invalidSummaryTime);
    return;
  }

  setSummaryTime(time);
  scheduleEveningSummary(ctx.api);
  await ctx.reply(TEXT.group.summaryTimeChanged);
  await showSettingsPanel(ctx);
}

/** Shows the "are you sure you want to replace the linked group?" screen. */
export async function requestGroupChange(ctx) {
  await showGroupChangeConfirm(ctx);
}

/**
 * Unlinks the current group once the admin confirms and leaves it
 * immediately (so it stops seeing photos from a group it's no longer
 * tracking), then shows Settings again -- its unlinked view already says
 * to add the bot to a group, so there's no need for a separate
 * confirmation message too.
 */
export async function confirmGroupChange(ctx) {
  const group = getLinkedGroup();
  clearLinkedGroup();

  if (group) {
    try {
      await ctx.api.leaveChat(group.chatId);
    } catch {
      // Already removed from the group, or some other transient issue -- not fatal.
    }
  }

  await showSettingsPanel(ctx);
}
