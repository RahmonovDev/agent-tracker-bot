// Builds InlineKeyboard objects. Nothing here sends anything -- that's
// ui/panels.js's job.
import { InlineKeyboard } from "grammy";
import { TEXT } from "./text.js";

export function controlPanelKeyboard() {
  return new InlineKeyboard()
    .text(TEXT.menu.shops, "menu_shops")
    .text(TEXT.menu.reports, "menu_reports")
    .row()
    .text(TEXT.menu.settings, "menu_settings")
    .text(TEXT.menu.agents, "menu_agents");
}
