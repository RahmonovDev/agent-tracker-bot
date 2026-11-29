// Opens (and creates, if missing) the SQLite database file. Nothing else
// lives here -- table schemas live next to the repository that owns them,
// in src/repositories/*.js.
import Database from "better-sqlite3";

export const db = new Database("data.sqlite");

// WAL mode lets reads and writes happen without locking the whole file.
db.pragma("journal_mode = WAL");
