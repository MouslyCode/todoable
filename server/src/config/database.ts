import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const database = new DatabaseSync(fileURLToPath(new URL("../../todoable.sqlite", import.meta.url)));

database.exec(`
    CREATE TABLE IF NOT EXISTS todos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1))
    );
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('admin', 'user'))
    );
    CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
    );
`);

const defaultTodosSeeded = database.prepare(
    "SELECT 1 FROM app_settings WHERE key = 'default_todos_seeded'",
).get();
if (!defaultTodosSeeded) {
    database.prepare(
        "INSERT OR IGNORE INTO todos (id, title, description, done) VALUES (?, ?, ?, ?)",
    ).run(1, "Homelab Devops", "Simple homelabs using virtual machine", 0);
    database.prepare(
        "INSERT OR IGNORE INTO todos (id, title, description, done) VALUES (?, ?, ?, ?)",
    ).run(2, "ERD Clinic Management", "Assignment for Database System", 1);
    database.prepare(
        "INSERT INTO app_settings (key, value) VALUES ('default_todos_seeded', 'true')",
    ).run();
}

export default database;
