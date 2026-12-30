import type { Request, Response } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";

// Mock handler: returns a static greeting.
export async function getHello(_req: Request, res: Response) {
    res.status(200).json(new ApiResponse("Hello World"));
}
