// Visits are counted per calendar day in Asia/Tashkent, regardless of
// where the server running the bot actually is.

/** @returns {string} today's date in Asia/Tashkent, as "YYYY-MM-DD". */
export function todayInTashkent() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tashkent",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** @param {string} dateStr - "YYYY-MM-DD". @returns {string} that date shifted by `days` calendar days. */
export function shiftDate(dateStr, days) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** @param {string} dateStr - "YYYY-MM-DD". @returns {string} the same date as "DD.MM.YYYY", for display. */
export function formatDateLabel(dateStr) {
  const [year, month, day] = dateStr.split("-");
  return `${day}.${month}.${year}`;
}

/**
 * @param {string} sqliteUtcTimestamp - a `created_at`-style value, e.g.
 * "2026-12-14 10:23:45" as SQLite's datetime('now') writes it (UTC,
 * no timezone marker).
 * @returns {string} that moment's time of day in Asia/Tashkent, as "HH:MM".
 */
export function formatTimeInTashkent(sqliteUtcTimestamp) {
  const date = new Date(sqliteUtcTimestamp.replace(" ", "T") + "Z");
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}
