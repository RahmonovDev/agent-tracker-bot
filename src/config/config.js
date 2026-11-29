// Reads environment variables once, in one place, and exports them as
// named constants. Nothing else in the app should touch process.env.
import "dotenv/config";

export const BOT_TOKEN = process.env.BOT_TOKEN;
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
