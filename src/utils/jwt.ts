import { env } from '../config/env.js';
import jwt from 'jsonwebtoken';
import type { StringValue } from 'ms';
import type { IToken } from '../types/jwt.types.js';

// interface IToken {
//     email: string;
//     role: 'USER' | 'ADMIN';
// }

export function generateRefreshAndAccessToken(email: String) {
    const refreshToken = jwt.sign({ email }, env.REFRESH_TOKEN_SECRET, {
        expiresIn: env.REFRESH_TOKEN_EXPIRE_TIME as StringValue,
    });

    const accessToken = jwt.sign({ email }, env.ACCESS_TOKEN_SECRET, {
        expiresIn: env.ACCESS_TOKEN_EXPIRE_TIME as StringValue,
    });

    return { refreshToken, accessToken };
}

export function verifyToken(accessToken: string, tokenSecret: string) {
    try {
        const payload = jwt.verify(accessToken, tokenSecret) as IToken;
        // console.log(payload);

        return payload;
    } catch (error) {
        throw new Error('Invalid token');
    }
}

export function generateAccessToken(email: string) {
    const accessToken = jwt.sign({ email }, env.ACCESS_TOKEN_SECRET, {
        expiresIn: env.ACCESS_TOKEN_EXPIRE_TIME as StringValue,
    });
    return accessToken;
}

export function generateJWTToken(email: string) {
    const token = jwt.sign({ email }, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRE_TIME as StringValue,
    });
    console.log(token);

    return token;
}

export function verifyJWTToken(token: string) {
    console.log(token);

    try {
        const payload = jwt.verify(token, env.JWT_SECRET) as IToken;
        console.log(payload);

        return payload;
    } catch (error) {
        throw new Error('Invalid token');
    }
}

// export function verifyRefreshToken(refreshToken: string) {
//     try {
//         const payload = jwt.verify(
//             refreshToken,
//             env.REFRESH_TOKEN_SECRET,
//         ) as IToken;
//         const accessToken = jwt.sign(
//             { email: payload.email },
//             env.ACCESS_TOKEN_SECRET,
//             { expiresIn: env.ACCESS_TOKEN_EXPIRE_TIME as StringValue },
//         );
//     } catch (error) {}
// }

// export function generateJWTtoken(payload: IToken): string {
//     const token = jwt.sign(
//         payload,
//         env.JWT_SECRET,
//         { expiresIn: env.JWT_EXPIRE_TIME as StringValue }
//     )
//     return token
// }

// export function verifyUserToken(req: AuthRequest, res: Response, next: NextFunction) {
//     const auth = req.headers.authorization
//     const token = auth && auth.split(' ')[1]

//     if(!token) return res.status(401).json({ message: "No token provided" });
//     try {
//         const payload = jwt.verify(token, env.JWT_SECRET) as IToken
//         req.user = payload
//         next()
//     } catch (error) {
//         return res.status(401).json({ message: "Invalid token"})
//     }
// }

// export function verifyAdminToken(req: AuthRequest, res: Response, next: NextFunction) {
//     const auth = req.headers.authorization
//     const token = auth && auth.split(' ')[1]

//     if(!token) return res.status(401).json({ message: "No token provided" });
//     try {
//         const payload = jwt.verify(token, env.JWT_SECRET) as IToken
//         console.log(payload);

//         if(payload.role !== 'ADMIN') return res.status(403).json({ message: "Access denied: Admins only" })
//         req.user = payload
//         next()
//     } catch (error) {
//         return res.json({ message: "Invalid token"})
//     }
// }
