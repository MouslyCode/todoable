import type { RequestHandler } from "express";
import { listUsers } from "../repositories/userRepository.js";

export const getUsers: RequestHandler = (_req, res) => {
    res.json(listUsers());
};
