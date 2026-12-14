// Listens for Telegram telling us the bot's own membership changed in a
// chat. This is how we detect "the admin added me to the agents' group"
// (and "someone removed me") without the bot ever needing to look up or
// join a group itself -- Bot API has no such ability, a human has to
// add it. We never post into the group itself here -- only to admins,
// in their private chat with the bot.
import { TEXT } from "../ui/text.js";
import { controlPanelKeyboard, addToGroupKeyboard } from "../ui/keyboards.js";
import {
  getLinkedGroup,
  setLinkedGroup,
  markGroupAdmin,
  clearLinkedGroup,
  migrateLinkedGroupChatId,
} from "../repositories/groupRepo.js";
import { listAdminUserIds } from "../repositories/usersRepo.js";
import { sendSetupMessage } from "../utils.js";
import { isAdmin } from "../auth.js";

/**
 * Sends a setup-status message to every logged-in admin, replacing
 * whatever setup message each of them last got (see utils.js).
 */
async function notifyAdmins(ctx, text, keyboard) {
  for (const adminId of listAdminUserIds()) {
    try {
      await sendSetupMessage(ctx.api, adminId, text, keyboard ? { reply_markup: keyboard } : undefined);
    } catch {
      // An admin may have blocked the bot or never opened a private chat
      // with it -- not fatal, the others still get notified.
    }
  }
}

/** Setup just finished (linked + admin): tell every admin and show the menu. */
async function notifySetupComplete(ctx) {
  for (const adminId of listAdminUserIds()) {
    try {
      await sendSetupMessage(ctx.api, adminId, TEXT.group.setupComplete);
      await ctx.api.sendMessage(adminId, TEXT.menu.title, { reply_markup: controlPanelKeyboard() });
    } catch {
      // Same as above.
    }
  }
}

export function registerGroupHandlers(bot) {
  // Telegram assigns a brand new chat id when a basic group is upgraded
  // to a supergroup -- which also happens behind the scenes whenever a
  // group is switched to public, since public groups must be
  // supergroups. Without this, the bot would silently stop recognizing
  // the linked group's messages after that (it'd still be watching the
  // old, now-dead chat id).
  bot.on("message:migrate_to_chat_id", async (ctx) => {
    const linked = getLinkedGroup();
    if (!linked || linked.chatId !== ctx.chat.id) return;

    migrateLinkedGroupChatId(ctx.chat.id, ctx.message.migrate_to_chat_id);
  });

  bot.on("my_chat_member", async (ctx) => {
    const update = ctx.myChatMember;
    const chat = update.chat;
    if (chat.type !== "group" && chat.type !== "supergroup") return;

    const was = update.old_chat_member.status;
    const now = update.new_chat_member.status;
    const wasInside = was === "member" || was === "administrator";
    const wasOutside = was === "left" || was === "kicked";
    const nowOutside = now === "left" || now === "kicked";
    const nowAdmin = now === "administrator";
    const linked = getLinkedGroup();

    // Removed from the group we currently have linked: unlink and remind
    // whoever's logged in, so setup doesn't silently stay broken.
    if (wasInside && nowOutside) {
      if (linked && linked.chatId === chat.id) {
        clearLinkedGroup();
        await notifyAdmins(ctx, TEXT.group.removedReminder, addToGroupKeyboard(ctx.me.username));
      }
      return;
    }

    // Added to a group: only auto-link if nothing is linked yet --
    // otherwise someone adding the bot elsewhere shouldn't silently
    // replace the real group.
    if (wasOutside && !nowOutside) {
      if (linked) return;

      // A bot's username is public, so anyone can find and add it to
      // their own group. Only accept the link if whoever added it is
      // actually a logged-in admin -- otherwise leave, don't link.
      if (!isAdmin(update.from.id)) {
        try {
          await ctx.api.leaveChat(chat.id);
        } catch {
          // Not fatal if we can't leave for some reason.
        }
        return;
      }

      setLinkedGroup(chat.id, chat.title);
      if (nowAdmin) {
        // Added directly with admin rights already granted.
        markGroupAdmin();
        await notifySetupComplete(ctx);
      } else {
        // Added as a plain member -- ask right away instead of making
        // the admin come back and check.
        await notifyAdmins(ctx, TEXT.group.awaitingAdminPrompt(chat.title));
      }
      return;
    }

    // Promoted to admin after having been added as a plain member earlier.
    if (was === "member" && nowAdmin) {
      if (linked && linked.chatId === chat.id) {
        markGroupAdmin();
        await notifySetupComplete(ctx);
      }
    }
  });
}
