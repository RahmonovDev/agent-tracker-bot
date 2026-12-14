// Entry point: wires everything together and starts long polling.
import { Bot } from "grammy";
import { BOT_TOKEN } from "./config/config.js";
import { registerLoginHandlers } from "./handlers/login.js";
import { registerShopsHandlers } from "./handlers/shops.js";
import { registerSettingsHandlers } from "./handlers/settings.js";
import { registerReportsHandlers } from "./handlers/reports.js";
import { registerGroupHandlers } from "./handlers/group.js";
import { registerVisitsHandlers } from "./handlers/visits.js";
import { registerStateRouter } from "./stateRouter.js";
import { scheduleEveningSummary } from "./jobs/eveningSummary.js";

const bot = new Bot(BOT_TOKEN);

registerLoginHandlers(bot);
registerShopsHandlers(bot);
registerSettingsHandlers(bot);
registerReportsHandlers(bot);
registerGroupHandlers(bot);
registerVisitsHandlers(bot);
// Must be registered after the handlers above, so e.g. typing /logout
// while awaiting a password still runs the /logout command instead of
// being swallowed as a "password" attempt.
registerStateRouter(bot);

scheduleEveningSummary(bot.api);

bot.catch((err) => {
  console.error("Bot error:", err);
});

// Last-resort safety net: code that runs outside grammY's own update
// handling (photoBatcher's setTimeout, the cron job) already catches
// its own errors, but this stops anything missed there from crashing
// the whole bot instead of just logging it.
process.on("unhandledRejection", (err) => {
  console.error("Unhandled rejection:", err);
});

bot.start();
console.log("Bot started.");
