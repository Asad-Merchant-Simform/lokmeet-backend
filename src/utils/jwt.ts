import { env } from '../config/env.js';
import jwt from 'jsonwebtoken';
import type { StringValue } from 'ms';
import type { IToken } from '../types/jwt.types.js';
import { ApiError } from './ApiError.js';

interface IPasswordReset {
    email: string;
}

export function generateRefreshAndAccessToken(id: String) {
    const refreshToken = jwt.sign({ id }, env.REFRESH_TOKEN_SECRET, {
        expiresIn: env.REFRESH_TOKEN_EXPIRE_TIME as StringValue,
    });

    const accessToken = jwt.sign({ id }, env.ACCESS_TOKEN_SECRET, {
        expiresIn: env.ACCESS_TOKEN_EXPIRE_TIME as StringValue,
    });

    return { refreshToken, accessToken };
}

export function verifyToken(accessToken: string, tokenSecret: string) {
    try {
        const payload = jwt.verify(accessToken, tokenSecret) as IToken;
        return payload;
    } catch (error) {
        throw new ApiError('Invalid token', 401);
    }
}

export function generateAccessToken(id: string) {
    const accessToken = jwt.sign({ id }, env.ACCESS_TOKEN_SECRET, {
        expiresIn: env.ACCESS_TOKEN_EXPIRE_TIME as StringValue,
    });
    return accessToken;
}

export function generateJWTToken(email: string) {
    const token = jwt.sign({ email }, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRE_TIME as StringValue,
    });
    return token;
}

export function verifyJWTToken(token: string) {
    try {
        const payload = jwt.verify(token, env.JWT_SECRET) as IPasswordReset;
        return payload;
    } catch (error) {
        throw new ApiError('Invalid token', 401);
    }
}
