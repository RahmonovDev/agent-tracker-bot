// Read-only aggregate queries for the "Hisobotlar" section. These join
// across regions/shops/agents/visits, so they don't belong to any one
// of those tables' own repository files.
import { db } from "../db.js";

/**
 * @param {string} visitDate - "YYYY-MM-DD", e.g. from dateUtils.js.
 * @returns {{ regionId: number, regionName: string, totalShops: number, visitedShops: number }[]}
 * Every region that has at least one shop, alphabetically.
 */
export function getRegionProgress(visitDate) {
  return db
    .prepare(
      `SELECT
         r.id AS regionId,
         r.name AS regionName,
         COUNT(DISTINCT s.id) AS totalShops,
         COUNT(DISTINCT CASE WHEN v.visit_date = ? THEN v.shop_id END) AS visitedShops
       FROM regions r
       JOIN shops s ON s.region_id = r.id AND s.is_deleted = 0
       LEFT JOIN visits v ON v.shop_id = s.id
       WHERE r.is_deleted = 0
       GROUP BY r.id, r.name
       HAVING COUNT(DISTINCT s.id) > 0
       ORDER BY r.name COLLATE NOCASE`
    )
    .all(visitDate);
}

/**
 * @param {string} visitDate - "YYYY-MM-DD", e.g. from dateUtils.js.
 * @returns {{ agentId: number, agentName: string, visitedShops: number }[]}
 * Every known agent, busiest first.
 */
export function getAgentProgress(visitDate) {
  return db
    .prepare(
      `SELECT
         a.telegram_user_id AS agentId,
         a.name AS agentName,
         COUNT(DISTINCT CASE WHEN v.visit_date = ? THEN v.shop_id END) AS visitedShops
       FROM agents a
       LEFT JOIN visits v ON v.agent_id = a.telegram_user_id
       GROUP BY a.telegram_user_id, a.name
       ORDER BY visitedShops DESC, a.name COLLATE NOCASE`
    )
    .all(visitDate);
}
