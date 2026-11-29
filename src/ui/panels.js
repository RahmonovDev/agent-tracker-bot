// "Show this whole screen" functions: text + keyboard together.
import { TEXT } from "./text.js";
import { controlPanelKeyboard } from "./keyboards.js";

/** The admin's main menu, shown after /login succeeds. */
export async function showControlPanel(ctx) {
  await ctx.reply(TEXT.menu.title, { reply_markup: controlPanelKeyboard() });
}
