// Entry point: wires everything together and starts long polling.
import "dotenv/config";
import { Bot } from "grammy";
import "./db.js";
import { registerLoginCommands } from "./commands/login.js";

const bot = new Bot(process.env.BOT_TOKEN);

registerLoginCommands(bot);

bot.catch((err) => {
  console.error("Bot error:", err);
});

bot.start();
console.log("Bot started.");
