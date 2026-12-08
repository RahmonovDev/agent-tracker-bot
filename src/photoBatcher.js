// Telegram delivers an album (several photos sent together) as separate
// "message:photo" updates that all share the same media_group_id, with
// the caption attached to only one of them. This buffers those updates
// in memory for a short window so the rest of the bot can treat a whole
// album as one incoming batch instead of reacting to each photo alone.
//
// A photo sent by itself (no media_group_id) is its own one-message
// batch, finalized right away -- there's nothing else to wait for.
const BATCH_WINDOW_MS = 2000;
const pendingBatches = new Map(); // media_group_id -> { messages, ctx, timer }

/**
 * Adds one photo message to its batch. Once no further photo for the
 * same media_group_id arrives within BATCH_WINDOW_MS, calls
 * onReady(messages, ctx) with every message collected for that batch
 * (ctx is whichever update arrived last, just used for its .api/.chat).
 */
export function collectPhoto(ctx, onReady) {
  const groupId = ctx.message.media_group_id;

  if (!groupId) {
    onReady([ctx.message], ctx);
    return;
  }

  let batch = pendingBatches.get(groupId);
  if (!batch) {
    batch = { messages: [] };
    pendingBatches.set(groupId, batch);
  }
  batch.messages.push(ctx.message);
  batch.ctx = ctx;

  clearTimeout(batch.timer);
  batch.timer = setTimeout(() => {
    pendingBatches.delete(groupId);
    onReady(batch.messages, batch.ctx);
  }, BATCH_WINDOW_MS);
}
