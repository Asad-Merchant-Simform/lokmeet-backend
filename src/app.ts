import express from "express";
import { authRoute } from "./routes/auth.route.js";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import { userRoute } from "./routes/user.route.js";
import { adminRoute } from "./routes/admin.route.js";
import { jwtMiddleware } from "./middlewares/jwt.middleware.js";
import { Role } from "./generated/prisma/enums.js";
import { eventRoute } from "./routes/event.route.js";
import { inviteRoute } from "./routes/invite.route.js";
import { venueRoute } from "./routes/venue.route.js";
import { helloRoute } from "./routes/hello.route.js";
import cors from "cors";

const app = express();

app.use(
    cors({
        origin: "*",
    }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/auth", authRoute);
app.use("/api/hello", helloRoute);
app.use("/api/user", userRoute);
app.use("/api/admin", jwtMiddleware(Role.ADMIN), adminRoute);

app.use("/api/event", jwtMiddleware(Role.USER), eventRoute);
app.use("/api/invite", jwtMiddleware(Role.USER), inviteRoute);
app.use("/api/venue", jwtMiddleware(Role.USER), venueRoute);

app.use(errorHandler);

export { app };
