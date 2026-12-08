// All SQL for the visits table lives here. One row per agent/shop/day --
// the unique index enforces "visiting the same shop twice a day counts
// once" at the database level, as a backstop to the explicit checks in
// flows/visitsFlow.js (which exist so we can reply with a clear reason).
import { db } from "../db.js";

db.exec(`
  CREATE TABLE IF NOT EXISTS visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    agent_id INTEGER NOT NULL,
    shop_id INTEGER NOT NULL,
    visit_date TEXT NOT NULL,
    media_group_id TEXT,
    chat_id INTEGER NOT NULL,
    message_id INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (agent_id, shop_id, visit_date)
  )
`);

// A batch of photos (one media_group_id) should only ever be recorded
// once, even if the exact same album gets resent later.
db.exec(`
  CREATE UNIQUE INDEX IF NOT EXISTS idx_visits_media_group
    ON visits (media_group_id) WHERE media_group_id IS NOT NULL
`);

/** @returns {boolean} true if this agent already has a visit at this shop today. */
export function hasVisitedToday(agentId, shopId, visitDate) {
  const row = db
    .prepare(`SELECT 1 FROM visits WHERE agent_id = ? AND shop_id = ? AND visit_date = ?`)
    .get(agentId, shopId, visitDate);
  return !!row;
}

/** @returns {boolean} true if this exact album was already recorded as a visit. */
export function isDuplicateBatch(mediaGroupId) {
  if (!mediaGroupId) return false;
  const row = db.prepare(`SELECT 1 FROM visits WHERE media_group_id = ?`).get(mediaGroupId);
  return !!row;
}

/** Records a new visit. Assumes the caller already checked for duplicates. */
export function insertVisit({ agentId, shopId, visitDate, mediaGroupId, chatId, messageId }) {
  db.prepare(
    `INSERT INTO visits (agent_id, shop_id, visit_date, media_group_id, chat_id, message_id)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(agentId, shopId, visitDate, mediaGroupId ?? null, chatId, messageId);
}

/** @returns {number} how many distinct shops this agent has visited today. */
export function countVisitsToday(agentId, visitDate) {
  const row = db
    .prepare(`SELECT COUNT(*) AS count FROM visits WHERE agent_id = ? AND visit_date = ?`)
    .get(agentId, visitDate);
  return row.count;
}
