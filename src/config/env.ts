import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    PORT: z.coerce.number(),
    NODE_ENV: z.enum(["development", "production", "test"]),
    DATABASE_URL: z.url(),
    JWT_SECRET: z.string(),
    CLOUDINARY_CLOUD_NAME: z.string(),
    CLOUDINARY_API_KEY: z.string(),
    CLOUDINARY_API_SECRET: z.string(),
    GMAIL_ACCOUNT_PASS_KEY: z.string(),
    GMAIL_ACCOUNT: z.string(),
    JWT_EXPIRE_TIME: z.string(),
    SALT_ROUNDS: z.coerce.number(),
    FRONTEND_URL: z.string(),
    REFRESH_TOKEN_SECRET: z.string(),
    ACCESS_TOKEN_SECRET: z.string(),
    REFRESH_TOKEN_EXPIRE_TIME: z.string(),
    ACCESS_TOKEN_EXPIRE_TIME: z.string(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    console.log("ENV variables are not set");
    console.log(parsed.error);
    process.exit(1);
}

export const env = parsed.data;
