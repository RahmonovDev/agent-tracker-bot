// Entry point: wires everything together and starts long polling.
import "dotenv/config";
import { Bot } from "grammy";
import { registerLoginCommands } from "./commands/login.js";
import { registerStateRouter } from "./stateRouter.js";

const bot = new Bot(process.env.BOT_TOKEN);

registerLoginCommands(bot);
// Must be registered after the commands above, so e.g. typing /logout
// while awaiting a password still runs the /logout command instead of
// being swallowed as a "password" attempt.
registerStateRouter(bot);

bot.catch((err) => {
  console.error("Bot error:", err);
});

bot.start();
console.log("Bot started.");
