// Listens for Telegram telling us the bot's own membership changed in a
// chat, and for the /start command Telegram sends automatically into a
// group right after the bot joins it via a ?startgroup=<token> deep
// link (see groupLinking.js and keyboards.js's addToGroupKeyboard) --
// that command is how we confirm a group add was actually authorized by
// a logged-in admin, no matter who physically tapped the button. We
// only ever post into the group itself to explain why we're about to
// leave it.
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
import { consumeLinkToken, createLinkToken } from "../groupLinking.js";
import { sendSetupMessage } from "../utils.js";

/**
 * Sends a setup-status message to every logged-in admin, replacing
 * whatever setup message each of them last got (see utils.js).
 * `buildKeyboard(adminId)`, if given, builds a per-admin keyboard (e.g.
 * one carrying that admin's own linking token) instead of a shared one.
 */
async function notifyAdmins(ctx, text, buildKeyboard) {
  for (const adminId of listAdminUserIds()) {
    try {
      const keyboard = buildKeyboard ? buildKeyboard(adminId) : undefined;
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

/** Explains why we're leaving, then leaves -- so whoever's there isn't left guessing. */
async function rejectAndLeave(ctx, reasonText) {
  try {
    await ctx.reply(reasonText);
  } catch {
    // Not fatal if we can't even post there.
  }
  try {
    await ctx.api.leaveChat(ctx.chat.id);
  } catch {
    // Not fatal if we can't leave for some reason.
  }
}

export function registerGroupHandlers(bot) {
  // Telegram sends this automatically right after the bot joins a group
  // via a ?startgroup=<token> deep link -- this is the only thing that
  // actually links a group now (see groupLinking.js). A bot's username
  // is public, so anyone can add it anywhere; without a valid token we
  // just explain that and leave rather than link.
  bot.command("start", async (ctx) => {
    if (ctx.chat.type !== "group" && ctx.chat.type !== "supergroup") return;

    const pending = consumeLinkToken(ctx.match);
    if (!pending) {
      await rejectAndLeave(ctx, TEXT.group.linkTokenInvalid);
      return;
    }

    if (getLinkedGroup()) {
      // Something else got linked in the meantime -- don't silently
      // overwrite it, and don't silently sit here doing nothing either.
      await rejectAndLeave(ctx, TEXT.group.alreadyLinkedElsewhere);
      return;
    }

    setLinkedGroup(ctx.chat.id, ctx.chat.title);

    const member = await ctx.api.getChatMember(ctx.chat.id, ctx.me.id);
    if (member.status === "administrator") {
      // Added directly with admin rights already granted.
      markGroupAdmin();
      await notifySetupComplete(ctx);
    } else {
      // Added as a plain member -- ask right away instead of making the
      // admin come back and check.
      await notifyAdmins(ctx, TEXT.group.awaitingAdminPrompt(ctx.chat.title));
    }
  });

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
    const nowOutside = now === "left" || now === "kicked";
    const nowAdmin = now === "administrator";
    const linked = getLinkedGroup();

    // Removed from the group we currently have linked: unlink and remind
    // whoever's logged in, so setup doesn't silently stay broken.
    if (wasInside && nowOutside) {
      if (linked && linked.chatId === chat.id) {
        clearLinkedGroup();
        await notifyAdmins(ctx, TEXT.group.removedReminder, (adminId) =>
          addToGroupKeyboard(ctx.me.username, createLinkToken(adminId))
        );
      }
      return;
    }

    // Being newly added to a group is handled by the /start command
    // above, not here -- that's the only way we actually know an admin
    // authorized it.

    // Promoted to admin after having been added as a plain member earlier.
    if (was === "member" && nowAdmin) {
      if (linked && linked.chatId === chat.id) {
        markGroupAdmin();
        await notifySetupComplete(ctx);
      }
    }
  });
}
