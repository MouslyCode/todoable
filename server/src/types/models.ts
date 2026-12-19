export type Todo = {
    id: number;
    title: string;
    description: string;
    done: boolean;
};

export type UserRole = "admin" | "user";

export type User = {
    id: string;
    email: string;
    passwordHash: string;
    role: UserRole;
};

export type TodoRow = {
    id: number;
    title: string;
    description: string;
    done: number;
};

export type UserRow = {
    id: string;
    email: string;
    passwordHash: string;
    role: UserRole;
};

export type AuthContext = {
    userId: string;
    role: UserRole;
    tokenId: string;
    expiresAt: number;
};

export type Credentials = {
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
