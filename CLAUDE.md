# Agent Tracker Bot

## The problem

Companies send sales agents to shops to check stock. Each agent has around 20
assigned shops. As proof, agents post a photo of the shelves in a Telegram
group with the shop name as the caption. Today a manager checks every photo
by hand, which is slow and confusing.

## What the bot does

- The bot sits in the agents' Telegram group, reads each photo's caption,
  figures out which agent visited which shop, and records it.
- Agents make typos, so the bot should match captions to the agent's own
  shops flexibly. If it's unsure, it should let the agent pick the right shop
  with buttons. If there's no caption or no match, it asks.
- It replies briefly so the agent knows the visit counted, for example
  "✅ Jon's shop — Aziz 7/20".
- Visits are counted per day (Asia/Tashkent time). Visiting the same shop
  twice in a day counts once. Duplicate photos are ignored.
- The manager can see each agent's progress for today and which shops are
  still missing. The bot also sends this summary automatically in the
  evening.
- The manager uploads the list of agents and their shops as an Excel file.

## Admin

Keep it simple: one shared admin password stored in `.env`. Anyone who
sends the correct password to `/login` in private chat gets admin access
on their own account -- multiple people can be logged in as admin at the
same time, and `/logout` only logs out the person who sends it. Only
logged-in admins can manage the bot, link the agents' group, import shops,
and see reports. One
company per bot for now.

## Tech stack

- Node.js, plain JavaScript (ES modules)
- grammY (Telegram bot framework)
- SQLite via better-sqlite3
- Fuse.js for fuzzy matching of captions to shop names
- ExcelJS for reading the agents/shops Excel import
- node-cron for the evening summary job
- Secrets in `.env`, with a `.env.example` and a `.gitignore`

## How to work with me

- I know JavaScript but I'm new to Telegram bots. Keep the code simple,
  organized into small files, and well commented.
- Explain anything Telegram-specific I need to set up (like BotFather
  settings).
- Don't write everything at once. Work one small step at a time: after each
  step, stop, explain how to test it, and wait for me to say "next step".
- Commit to git after each working step.
