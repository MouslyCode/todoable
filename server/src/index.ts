import { randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import cors from "cors";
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

let todos: Todo[] = [
    { id: 1, title: "Homelab Devops", description: "Simple homelabs using virtual machine", done: false },
    { id: 2, title: "ERD Clinic Management", description: "Assignment for Database System", done: true },
];
let nextTodoId = Math.max(0, ...todos.map((todo) => todo.id)) + 1;

const users: User[] = [];
const revokedTokens = new Map<string, number>();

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

        const user = users.find((candidate) => candidate.id === claims.sub);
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
    if (users.some((user) => user.email === email)) {
        res.status(409).json({ error: "Email is already registered" });
        return;
    }

    const user: User = {
        id: randomUUID(),
        email,
        passwordHash: await bcrypt.hash(req.body.password, PASSWORD_HASH_ROUNDS),
        role: "user",
    };
    users.push(user);

    res.status(201).json({ id: user.id, email: user.email, role: user.role });
});

app.post("/auth/login", async (req, res) => {
    if (!isCredentials(req.body)) {
        res.status(400).json({ error: "Email and password are required" });
        return;
    }

    const email = normalizeEmail(req.body.email);
    const user = users.find((candidate) => candidate.email === email);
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
    res.json(todos);
});

app.post("/todos", (req, res) => {
    const { title, description } = req.body;
    if (typeof title !== "string" || typeof description !== "string") {
        res.status(400).json({ error: "Title and description are required" });
        return;
    }

    const id = nextTodoId++;

    todos.push({
        id: id,
        title,
        description,
        done: false,
    });
    res.status(201).json({
        id: id,
        title: title,
        description: description,
        message: "Todo created successfully"
    });
});

app.patch("/todos/:id", (req, res) => {
    const todoId = parseInt(req.params.id, 10);
    const todo = todos.find((t) => t.id === todoId);
    if (!todo) {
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

    if (title !== undefined) todo.title = title.trim();
    if (description !== undefined) todo.description = description;
    if (done !== undefined) todo.done = done;

    res.json(
        todo
    );
});

app.delete("/todos/:id", (req, res) => {
    const todoId = parseInt(req.params.id, 10);
    const todoIndex = todos.findIndex((t) => t.id === todoId);
    if (todoIndex === -1) {
        res.status(404).json({ error: "Todo not found" });
        return;
    }
    todos.splice(todoIndex, 1);
    res.json({
        id: todoId,
        message: "Todo deleted successfully"
    });
});

app.get("/admin/users", authenticate, requireAdmin, (_req, res) => {
    res.json(users.map(({ id, email, role }) => ({ id, email, role })));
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
    if (users.some((user) => user.email === normalizedEmail)) {
        return;
    }

    users.push({
        id: randomUUID(),
        email: normalizedEmail,
        passwordHash: await bcrypt.hash(password, PASSWORD_HASH_ROUNDS),
        role: "admin",
    });
}

await createBootstrapAdmin();
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
