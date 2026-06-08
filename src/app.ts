import express from "express";
import { authRoute } from "./routes/auth.route.js";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import { userRoute } from "./routes/user.route.js";
import { adminRoute } from "./routes/admin.route.js";
import { jwtMiddleware } from "./middlewares/jwt.middleware.js";
import { Role } from "./generated/prisma/enums.js";
import cors from "cors";

const app = express();

app.use(
    cors({
        origin: "http://localhost:4200",
        credentials: true,
    }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/auth", authRoute);
app.use("/api/user", userRoute);
app.use("/api/admin", jwtMiddleware(Role.ADMIN), adminRoute);

app.use(errorHandler);

export { app };
