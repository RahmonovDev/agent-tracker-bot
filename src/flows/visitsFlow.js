// Turns a batch of photos posted in the agents' group into a recorded
// shop visit (or an explanation of why it couldn't be).
import { TEXT } from "../ui/text.js";
import { shopPickKeyboard } from "../ui/keyboards.js";
import { matchShops } from "../matching.js";
import { todayInTashkent } from "../dateUtils.js";
import { ensureAgent } from "../repositories/agentsRepo.js";
import { listAllShops, getShopById } from "../repositories/shopsRepo.js";
import { hasVisitedToday, isDuplicateBatch, insertVisit, countVisitsToday } from "../repositories/visitsRepo.js";
import { setUserState, getUserState, clearUserState } from "../repositories/usersRepo.js";
import { States } from "../states.js";

const MIN_PHOTOS_PER_VISIT = 4;
const MAX_SHOP_CANDIDATES = 5;

/** Handles one finished batch of photos (see photoBatcher.js). */
export async function handlePhotoBatch(messages, ctx) {
  const senderId = ctx.from.id;
  const senderName = [ctx.from.first_name, ctx.from.last_name].filter(Boolean).join(" ");
  ensureAgent(senderId, senderName);

  if (messages.length < MIN_PHOTOS_PER_VISIT) {
    await ctx.reply(TEXT.visits.notEnoughPhotos);
    return;
  }

  // Telegram only attaches the caption to one message of the album.
  const captionMessage = messages.find((message) => message.caption);
  if (!captionMessage) {
    await ctx.reply(TEXT.visits.noCaption);
    return;
  }

  const caption = captionMessage.caption.trim();
  const matches = matchShops(caption, listAllShops());
  const photoInfo = {
    mediaGroupId: captionMessage.media_group_id ?? null,
    chatId: ctx.chat.id,
    messageId: captionMessage.message_id,
  };

  if (matches.length === 0) {
    await ctx.reply(TEXT.visits.noMatch(caption));
    return;
  }

  if (matches.length > 1) {
    const candidates = matches.slice(0, MAX_SHOP_CANDIDATES);
    const candidateShopIds = candidates.map((shop) => shop.id);
    setUserState(senderId, States.AWAITING_SHOP_PICK, { ...photoInfo, candidateShopIds });
    await ctx.reply(TEXT.visits.pickShop, { reply_markup: shopPickKeyboard(candidates, senderId) });
    return;
  }

  await finalizeVisit(ctx, senderId, matches[0], photoInfo);
}

/** Resolves the shop the agent picked from the disambiguation buttons. */
export async function resolveShopPick(ctx, senderId, shopId) {
  const userState = getUserState(senderId);
  if (!userState || userState.state !== States.AWAITING_SHOP_PICK) {
    await ctx.reply(TEXT.visits.pickExpired);
    return;
  }

  // The buttons only ever show the shops we actually offered, but
  // callback_data isn't cryptographically tied to the button someone
  // tapped -- a non-standard client could send back any shopId. Reject
  // anything outside what this pick actually offered.
  if (!userState.data.candidateShopIds.includes(shopId)) {
    await ctx.reply(TEXT.visits.pickExpired);
    return;
  }

  clearUserState(senderId);

  const shop = getShopById(shopId);
  if (!shop) {
    await ctx.reply(TEXT.shops.shopNotFound);
    return;
  }

  await finalizeVisit(ctx, senderId, shop, userState.data);
}

/** Dedup checks, then records the visit and confirms it. */
async function finalizeVisit(ctx, agentId, shop, { mediaGroupId, chatId, messageId }) {
  if (isDuplicateBatch(mediaGroupId)) {
    await ctx.reply(TEXT.visits.duplicateBatch);
    return;
  }

  const visitDate = todayInTashkent();
  if (hasVisitedToday(agentId, shop.id, visitDate)) {
    await ctx.reply(TEXT.visits.alreadyVisitedToday(shop.name));
    return;
  }

  insertVisit({ agentId, shopId: shop.id, visitDate, mediaGroupId, chatId, messageId });

  try {
    await ctx.api.setMessageReaction(chatId, messageId, [{ type: "emoji", emoji: "👍" }]);
  } catch {
    // Not fatal, e.g. if the message is somehow gone by now.
  }

  const count = countVisitsToday(agentId, visitDate);
  await ctx.reply(TEXT.visits.success(shop.name, count));
}
