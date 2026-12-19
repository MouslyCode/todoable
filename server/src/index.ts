import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import bcrypt from "bcrypt";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import express, { type RequestHandler } from "express";
import jwt from "jsonwebtoken";

type Todo = {
    id: number;
    title: string;
    description: string;
    done: boolean;
};

type UserRole = "admin" | "user";

type User = {
    id: string;
    email: string;
    passwordHash: string;
    role: UserRole;
};

type TodoRow = {
    id: number;
    title: string;
    description: string;
    done: number;
};

type UserRow = {
    id: string;
    email: string;
    passwordHash: string;
    role: UserRole;
};

type AuthContext = {
    userId: string;
    role: UserRole;
    tokenId: string;
    expiresAt: number;
};

type Credentials = {
    email: string;
    password: string;
};

declare global {
    namespace Express {
        interface Request {
            auth?: AuthContext;
        }
    }
}

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET, "utf8") < 32) {
    throw new Error("JWT_SECRET must be set to a secret of at least 32 bytes");
}

const app = express();
const PORT = 3000;
const TOKEN_LIFETIME_SECONDS = 60 * 60;
const PASSWORD_HASH_ROUNDS = 12;

app.use(cors());
app.use(express.json());

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json({ error: "Too many login attempts. Please try again later." });
    },
});

const database = new DatabaseSync(fileURLToPath(new URL("../todoable.sqlite", import.meta.url)));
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

const revokedTokens = new Map<string, number>();

function findUserById(id: string): User | undefined {
    const row = database.prepare(
        "SELECT id, email, password_hash AS passwordHash, role FROM users WHERE id = ?",
    ).get(id) as UserRow | undefined;
    return row;
}

function findUserByEmail(email: string): User | undefined {
    const row = database.prepare(
        "SELECT id, email, password_hash AS passwordHash, role FROM users WHERE email = ?",
    ).get(email) as UserRow | undefined;
    return row;
}

function toTodo(row: TodoRow): Todo {
    return {
        id: row.id,
        title: row.title,
        description: row.description,
        done: row.done === 1,
    };
}

function isCredentials(body: unknown): body is Credentials {
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        return false;
    }

    const credentials = body as Record<string, unknown>;
    return typeof credentials.email === "string" && typeof credentials.password === "string";
}

function normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPassword(password: string): boolean {
    return password.length >= 8 && Buffer.byteLength(password, "utf8") <= 72;
}

const authenticate: RequestHandler = (req, res, next) => {
    const authorization = req.get("authorization");
    if (!authorization?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Authentication required" });
        return;
    }

    try {
        const token = authorization.slice("Bearer ".length).trim();
        const claims = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
        if (
            typeof claims === "string"
            || typeof claims.sub !== "string"
            || typeof claims.jti !== "string"
            || typeof claims.exp !== "number"
        ) {
            res.status(401).json({ error: "Invalid or expired token" });
            return;
        }

        const now = Math.floor(Date.now() / 1000);
        for (const [tokenId, expiresAt] of revokedTokens) {
            if (expiresAt <= now) {
                revokedTokens.delete(tokenId);
            }
        }

        const user = findUserById(claims.sub);
        if (!user || revokedTokens.has(claims.jti)) {
            res.status(401).json({ error: "Invalid or expired token" });
            return;
        }

        req.auth = {
            userId: user.id,
            role: user.role,
            tokenId: claims.jti,
            expiresAt: claims.exp,
        };
        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            res.status(401).json({ error: "Invalid or expired token" });
            return;
        }

        next(error);
    }
};

const requireAdmin: RequestHandler = (req, res, next) => {
    if (req.auth?.role !== "admin") {
        res.status(403).json({ error: "Admin access required" });
        return;
    }

    next();
};

app.get("/", (_req, res) => {
    res.json({ message: "Todoable API is running" });
});

app.post("/auth/register", async (req, res) => {
    if (!isCredentials(req.body)) {
        res.status(400).json({ error: "Email and password are required" });
        return;
    }

    const email = normalizeEmail(req.body.email);
    if (!isValidEmail(email)) {
        res.status(400).json({ error: "A valid email is required" });
        return;
    }
    if (!isValidPassword(req.body.password)) {
        res.status(400).json({ error: "Password must be 8-72 bytes" });
        return;
    }
    if (findUserByEmail(email)) {
        res.status(409).json({ error: "Email is already registered" });
        return;
    }

    const user: User = {
        id: randomUUID(),
        email,
        passwordHash: await bcrypt.hash(req.body.password, PASSWORD_HASH_ROUNDS),
        role: "user",
    };
    const result = database.prepare(
        "INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO NOTHING",
    ).run(user.id, user.email, user.passwordHash, user.role);
    if (Number(result.changes) === 0) {
        res.status(409).json({ error: "Email is already registered" });
        return;
    }

    res.status(201).json({ id: user.id, email: user.email, role: user.role });
});

app.post("/auth/login", loginLimiter, async (req, res) => {
    if (!isCredentials(req.body)) {
        res.status(400).json({ error: "Email and password are required" });
        return;
    }

    const email = normalizeEmail(req.body.email);
    const user = findUserByEmail(email);
    if (
        !user
        || Buffer.byteLength(req.body.password, "utf8") > 72
        || !(await bcrypt.compare(req.body.password, user.passwordHash))
    ) {
        res.status(401).json({ error: "Invalid email or password" });
        return;
    }

    const token = jwt.sign({}, JWT_SECRET, {
        algorithm: "HS256",
        subject: user.id,
        jwtid: randomUUID(),
        expiresIn: TOKEN_LIFETIME_SECONDS,
    });

    res.json({
        token,
        tokenType: "Bearer",
        expiresIn: TOKEN_LIFETIME_SECONDS,
    });
});

app.post("/auth/logout", authenticate, (req, res) => {
    if (!req.auth) {
        res.status(401).json({ error: "Authentication required" });
        return;
    }

    revokedTokens.set(req.auth.tokenId, req.auth.expiresAt);
    res.json({ message: "Logged out successfully" });
});

app.use("/todos", authenticate);

app.get("/todos", (_req, res) => {
    const rows = database.prepare(
        "SELECT id, title, description, done FROM todos ORDER BY id",
    ).all() as TodoRow[];
    res.json(rows.map(toTodo));
});

app.post("/todos", (req, res) => {
    const { title, description } = req.body;
    if (typeof title !== "string" || typeof description !== "string") {
        res.status(400).json({ error: "Title and description are required" });
        return;
    }

    const result = database.prepare(
        "INSERT INTO todos (title, description, done) VALUES (?, ?, 0)",
    ).run(title, description);
    const id = Number(result.lastInsertRowid);
    res.status(201).json({
        id: id,
        title: title,
        description: description,
        message: "Todo created successfully"
    });
});

app.patch("/todos/:id", (req, res) => {
    const todoId = parseInt(req.params.id, 10);
    const existingTodo = database.prepare(
        "SELECT id, title, description, done FROM todos WHERE id = ?",
    ).get(todoId) as TodoRow | undefined;
    if (!existingTodo) {
        res.status(404).json({ error: "Todo not found" });
        return;
    }

    const { title, description, done } = req.body ?? {};

    if (title === undefined && description === undefined && done === undefined) {
        res.status(400).json({ error: "Provide at least one field to update" });
        return;
    }
    if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
        res.status(400).json({ error: "Title must be a non-empty string" });
        return;
    }
    if (description !== undefined && typeof description !== "string") {
        res.status(400).json({ error: "Description must be a string" });
        return;
    }
    if (done !== undefined && typeof done !== "boolean") {
        res.status(400).json({ error: "Done must be true or false" });
        return;
    }

    const updates: string[] = [];
    const values: (string | number)[] = [];
    if (title !== undefined) {
        updates.push("title = ?");
        values.push(title.trim());
    }
    if (description !== undefined) {
        updates.push("description = ?");
        values.push(description);
    }
    if (done !== undefined) {
        updates.push("done = ?");
        values.push(done ? 1 : 0);
    }

    database.prepare(`UPDATE todos SET ${updates.join(", ")} WHERE id = ?`).run(...values, todoId);
    const updatedTodo = database.prepare(
        "SELECT id, title, description, done FROM todos WHERE id = ?",
    ).get(todoId) as TodoRow;
    res.json(toTodo(updatedTodo));
});

app.delete("/todos/:id", (req, res) => {
    const todoId = parseInt(req.params.id, 10);
    const result = database.prepare("DELETE FROM todos WHERE id = ?").run(todoId);
    if (Number(result.changes) === 0) {
        res.status(404).json({ error: "Todo not found" });
        return;
    }
    res.json({
        id: todoId,
        message: "Todo deleted successfully"
    });
});

app.get("/admin/users", authenticate, requireAdmin, (_req, res) => {
    const users = database.prepare(
        "SELECT id, email, role FROM users ORDER BY email",
    ).all();
    res.json(users);
});

async function createBootstrapAdmin(): Promise<void> {
    const email = process.env.BOOTSTRAP_ADMIN_EMAIL;
    const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
    if (!email && !password) {
        return;
    }
    if (!email || !password) {
        throw new Error("Set both BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD");
    }

    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail) || !isValidPassword(password)) {
        throw new Error("Bootstrap admin credentials are invalid (password must be 8-72 bytes)");
    }
    if (findUserByEmail(normalizedEmail)) {
        return;
    }

    database.prepare(
        "INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO NOTHING",
    ).run(
        randomUUID(),
        normalizedEmail,
        await bcrypt.hash(password, PASSWORD_HASH_ROUNDS),
        "admin",
    );
}

await createBootstrapAdmin();
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
