// Turns a batch of photos posted in the agents' group into a recorded
// shop visit (or an explanation of why it couldn't be).
import { TEXT } from "../ui/text.js";
import { shopPickKeyboard } from "../ui/keyboards.js";
import { matchShops, findExactShop } from "../matching.js";
import { todayInTashkent } from "../dateUtils.js";
import { ensureAgent } from "../repositories/agentsRepo.js";
import { listAllShops, getShopById } from "../repositories/shopsRepo.js";
import { hasVisitedToday, isDuplicateBatch, insertVisit } from "../repositories/visitsRepo.js";
import { setUserState, getUserState, clearUserState } from "../repositories/usersRepo.js";
import { States } from "../states.js";

const MIN_PHOTOS_PER_VISIT = 4;
const MAX_SHOP_CANDIDATES = 5;

/** Replies as a Telegram reply to the given message, so it's clear which photo/album it's about. */
function replyTo(ctx, text, messageId, extra) {
  return ctx.reply(text, { ...extra, reply_parameters: { message_id: messageId } });
}

/** Removes the picker message once a button on it has actually been acted on, so it doesn't linger. */
async function deletePickerMessage(ctx) {
  try {
    await ctx.deleteMessage();
  } catch {
    // Not fatal, e.g. if it's already gone or too old to delete.
  }
}

/**
 * Handles one finished batch of photos (see photoBatcher.js). Wrapped in
 * its own try/catch because photoBatcher.js calls this from a bare
 * setTimeout, outside grammY's own update-handling chain -- without
 * this, a failed reply (e.g. a network blip) would become an unhandled
 * promise rejection and crash the whole bot, not just this one batch.
 */
export async function handlePhotoBatch(messages, ctx) {
  try {
    const senderId = ctx.from.id;
    const senderName = [ctx.from.first_name, ctx.from.last_name].filter(Boolean).join(" ");
    ensureAgent(senderId, senderName);

    if (messages.length < MIN_PHOTOS_PER_VISIT) {
      await replyTo(ctx, TEXT.visits.notEnoughPhotos, messages[0].message_id);
      return;
    }

    // Telegram only attaches the caption to one message of the album.
    const captionMessage = messages.find((message) => message.caption);
    if (!captionMessage) {
      await replyTo(ctx, TEXT.visits.noCaption, messages[0].message_id);
      return;
    }

    const caption = captionMessage.caption.trim();
    const photoInfo = {
      mediaGroupId: captionMessage.media_group_id ?? null,
      chatId: ctx.chat.id,
      messageId: captionMessage.message_id,
    };

    const shops = listAllShops();

    // A correctly-typed caption (just different case/spacing) names its
    // shop unambiguously -- no need to make the agent confirm it.
    const exactShop = findExactShop(caption, shops);
    if (exactShop) {
      await finalizeVisit(ctx, senderId, exactShop, photoInfo);
      return;
    }

    const matches = matchShops(caption, shops);
    if (matches.length === 0) {
      await replyTo(ctx, TEXT.visits.noMatch(caption), captionMessage.message_id);
      return;
    }

    // Always confirm via buttons, even for a single match -- a confident
    // fuzzy match can still be the wrong shop, and the agent needs a way
    // to say so (the "none of these" button) rather than it being recorded
    // outright.
    const candidates = matches.slice(0, MAX_SHOP_CANDIDATES);
    const candidateShopIds = candidates.map((shop) => shop.id);
    setUserState(senderId, States.AWAITING_SHOP_PICK, { ...photoInfo, candidateShopIds });
    await replyTo(ctx, TEXT.visits.pickShop, captionMessage.message_id, {
      reply_markup: shopPickKeyboard(candidates, senderId),
    });
  } catch (err) {
    console.error("Error handling photo batch:", err);
  }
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
    await replyTo(ctx, TEXT.visits.pickExpired, userState.data.messageId);
    return;
  }

  clearUserState(senderId);
  await deletePickerMessage(ctx);

  const shop = getShopById(shopId);
  if (!shop) {
    await replyTo(ctx, TEXT.shops.shopNotFound, userState.data.messageId);
    return;
  }

  await finalizeVisit(ctx, senderId, shop, userState.data);
}

/** Resolves the "none of these" button: the caption matched the wrong shop(s). */
export async function rejectShopPick(ctx, senderId) {
  const userState = getUserState(senderId);
  if (!userState || userState.state !== States.AWAITING_SHOP_PICK) {
    await ctx.reply(TEXT.visits.pickExpired);
    return;
  }
  clearUserState(senderId);
  await deletePickerMessage(ctx);

  await replyTo(ctx, TEXT.visits.pickNone, userState.data.messageId);
}

/** Dedup checks, then records the visit and confirms it. */
async function finalizeVisit(ctx, agentId, shop, { mediaGroupId, chatId, messageId }) {
  if (isDuplicateBatch(mediaGroupId)) {
    await replyTo(ctx, TEXT.visits.duplicateBatch, messageId);
    return;
  }

  const visitDate = todayInTashkent();
  if (hasVisitedToday(agentId, shop.id, visitDate)) {
    await replyTo(ctx, TEXT.visits.alreadyVisitedToday(shop.name), messageId);
    return;
  }

  insertVisit({ agentId, shopId: shop.id, visitDate, mediaGroupId, chatId, messageId });

  // The reaction alone is the confirmation for a new visit -- no reply text.
  try {
    await ctx.api.setMessageReaction(chatId, messageId, [{ type: "emoji", emoji: "👍" }]);
  } catch {
    // Not fatal, e.g. if the message is somehow gone by now.
  }
}
