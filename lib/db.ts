import Database from "better-sqlite3";
import path from "path";

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    const isWindows = process.platform === "win32";
    const homeDir = isWindows
      ? process.env.USERPROFILE
      : process.env.HOME;

    const dbPath =
      process.env.OPENCODE_DB_PATH ||
      path.join(homeDir || "", ".local", "share", "opencode", "opencode.db");

    db = new Database(dbPath, { readonly: true });
    db.pragma("journal_mode = WAL");
    db.pragma("synchronous = NORMAL");
  }
  return db;
}
