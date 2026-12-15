import express from "express";
import cors from "cors";

type Todo = {
    id: number;
    title: string;
    description: string;
    done: boolean;
};

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let todos: Todo[] = [
    { id: 1, title: "Homelab Devops", description: "Simple homelabs using virtual machine", done: false },
    { id: 2, title: "ERD Clinic Management", description: "Assignment for Database System", done: true },
];

app.get("/", (_req, res) => {
    res.json({ message: "Todoable API is running" });
});

app.get("/todos", (_req, res) => {
    res.json(todos);
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});