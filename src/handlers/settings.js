// Callback handlers for the "Sozlamalar" section.
import { isAdmin } from "../auth.js";
import { showSettingsPanel, requestGroupChange, confirmGroupChange } from "../flows/settingsFlow.js";
import { ack } from "../utils.js";

export function registerSettingsHandlers(bot) {
  bot.callbackQuery("menu_settings", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showSettingsPanel(ctx);
  });

  // Nothing to do besides showing the instructions again -- actually
  // linking happens automatically once the bot is added to a group.
  bot.callbackQuery("group_add", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await showSettingsPanel(ctx);
  });

  bot.callbackQuery("group_change", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await requestGroupChange(ctx);
  });

  bot.callbackQuery("group_change_confirm", async (ctx) => {
    await ack(ctx);
    if (!isAdmin(ctx.from.id)) return;

    await confirmGroupChange(ctx);
  });
}
