// Opens (and creates, if missing) the SQLite database file and makes sure
// all the tables the bot needs exist. Every other file imports `db` from
// here instead of touching better-sqlite3 directly.
import Database from "better-sqlite3";

export const db = new Database("data.sqlite");

// WAL mode lets reads and writes happen without locking the whole file.
db.pragma("journal_mode = WAL");

// Holds exactly one row: the Telegram user_id of whoever is currently
// logged in as admin. `id` is always 1, so we only ever have one row and
// can update it in place when someone logs in from a different account.
db.exec(`
  CREATE TABLE IF NOT EXISTS admin_session (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    telegram_user_id INTEGER
  )
`);
