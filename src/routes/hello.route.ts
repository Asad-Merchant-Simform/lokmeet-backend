import express from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getHello } from "../controllers/hello.controller.js";

const helloRoute = express.Router();

helloRoute.get("/", asyncHandler(getHello));

export { helloRoute };
