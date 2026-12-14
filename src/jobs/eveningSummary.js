// The daily evening summary posted to the agents' group: how many shops
// each agent visited that day. Runs on a cron schedule (Asia/Tashkent),
// at whatever time is stored in settings (see groupRepo.js) -- the admin
// changes it from Settings, which calls scheduleEveningSummary() again
// to pick up the new time without restarting the bot.
import cron from "node-cron";
import { getSummaryTime, getLinkedGroup } from "../repositories/groupRepo.js";
import { getAgentProgress } from "../repositories/reportsRepo.js";
import { todayInTashkent, formatDateLabel } from "../dateUtils.js";
import { TEXT } from "../ui/text.js";

let task;

function toCronExpression(time) {
  const [hour, minute] = time.split(":").map(Number);
  return `${minute} ${hour} * * *`;
}

/**
 * node-cron calls this directly, outside grammY's own update-handling
 * chain -- so the whole body is wrapped here, not just the network
 * call, to make sure a DB hiccup can't turn into an unhandled promise
 * rejection and crash the bot once a day.
 */
async function sendDailySummary(api) {
  try {
    const group = getLinkedGroup();
    if (!group || !group.isAdmin) return;

    const visitDate = todayInTashkent();
    const agents = getAgentProgress(visitDate);
    if (!agents.length) return;

    const lines = agents.map((a) => TEXT.reports.agentSummaryLine(a.agentName, a.visitedShops)).join("\n");
    const text = `${TEXT.reports.dailySummaryTitle(formatDateLabel(visitDate))}\n\n${lines}`;

    await api.sendMessage(group.chatId, text);
  } catch (err) {
    console.error("Error sending daily summary:", err);
  }
}

/**
 * Starts the evening-summary job, or reschedules it to a new time if
 * it's already running (called again whenever the admin changes the
 * time in Settings).
 */
export function scheduleEveningSummary(api) {
  if (task) task.stop();
  task = cron.schedule(toCronExpression(getSummaryTime()), () => sendDailySummary(api), { timezone: "Asia/Tashkent" });
}
