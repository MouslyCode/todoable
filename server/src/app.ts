import cors from "cors";
import express from "express";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import todoRoutes from "./routes/todoRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
    res.json({ message: "Todoable API is running" });
});

app.use("/auth", authRoutes);
app.use("/todos", todoRoutes);
app.use("/admin", adminRoutes);

export default app;
