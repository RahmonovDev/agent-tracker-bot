// Wiring for the agents' group: photos become visits.
import { TEXT } from "../ui/text.js";
import { collectPhoto } from "../photoBatcher.js";
import { handlePhotoBatch, resolveShopPick, rejectShopPick } from "../flows/visitsFlow.js";
import { getLinkedGroup } from "../repositories/groupRepo.js";
import { ack } from "../utils.js";

export function registerVisitsHandlers(bot) {
  bot.on("message:photo", async (ctx) => {
    const linked = getLinkedGroup();
    if (!linked || ctx.chat.id !== linked.chatId) return;

    collectPhoto(ctx, handlePhotoBatch);
  });

  bot.callbackQuery(/^visit_pick:(-?\d+):(\d+)$/, async (ctx) => {
    const senderId = Number(ctx.match[1]);
    const shopId = Number(ctx.match[2]);

    // The disambiguation buttons are only for the agent who posted the
    // photos -- anyone else in the group tapping them is ignored.
    if (ctx.from.id !== senderId) {
      await ctx.answerCallbackQuery({ text: TEXT.visits.notForYou, show_alert: true });
      return;
    }

    await ack(ctx);
    await resolveShopPick(ctx, senderId, shopId);
  });

  bot.callbackQuery(/^visit_pick_none:(-?\d+)$/, async (ctx) => {
    const senderId = Number(ctx.match[1]);

    if (ctx.from.id !== senderId) {
      await ctx.answerCallbackQuery({ text: TEXT.visits.notForYou, show_alert: true });
      return;
    }

    await ack(ctx);
    await rejectShopPick(ctx, senderId);
  });
}
