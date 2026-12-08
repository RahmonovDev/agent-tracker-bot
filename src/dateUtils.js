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
