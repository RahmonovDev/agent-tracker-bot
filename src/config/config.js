// Reads environment variables once, in one place, and exports them as
// named constants. Nothing else in the app should touch process.env.
import "dotenv/config";

export const BOT_TOKEN = process.env.BOT_TOKEN;
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

// Fail loudly at startup instead of silently running with a missing
// token or a blank admin password (which login() would otherwise treat
// as "correct" for an empty/whitespace-only login attempt).
for (const [name, value] of [["BOT_TOKEN", BOT_TOKEN], ["ADMIN_PASSWORD", ADMIN_PASSWORD]]) {
  if (!value || !value.trim()) {
    throw new Error(`Missing ${name} in .env -- see .env.example.`);
  }
}
