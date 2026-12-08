// Listens for Telegram telling us the bot's own membership changed in a
// chat. This is how we detect "the admin added me to the agents' group"
// without the bot ever needing to look up or join a group itself --
// Bot API has no such ability, a human has to add it.
import { TEXT } from "../ui/text.js";
import { getLinkedGroup, setLinkedGroup } from "../repositories/groupRepo.js";

export function registerGroupHandlers(bot) {
  bot.on("my_chat_member", async (ctx) => {
    const update = ctx.myChatMember;
    const chat = update.chat;
    if (chat.type !== "group" && chat.type !== "supergroup") return;

    const wasOutside = update.old_chat_member.status === "left" || update.old_chat_member.status === "kicked";
    const nowInside =
      update.new_chat_member.status === "member" || update.new_chat_member.status === "administrator";

    if (wasOutside && nowInside) {
      // Only auto-link if nothing is linked yet -- otherwise someone
      // adding the bot elsewhere shouldn't silently replace the real group.
      if (getLinkedGroup()) return;

      setLinkedGroup(chat.id, chat.title);
      await ctx.api.sendMessage(chat.id, TEXT.group.linkedAnnounce(chat.title));
      return;
    }

    if (update.old_chat_member.status === "member" && update.new_chat_member.status === "administrator") {
      const linked = getLinkedGroup();
      if (linked && linked.chatId === chat.id) {
        await ctx.api.sendMessage(chat.id, TEXT.group.adminAnnounce);
      }
    }
  });
}
