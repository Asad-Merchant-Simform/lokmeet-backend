import { env } from '../config/env.js';
import type { Request, Response, NextFunction } from 'express';
import { generateAccessToken, verifyToken } from '../utils/jwt.js';
import { AuthRepository } from '../repository/auth.repository.js';
import type { AuthRequest } from '../types/jwt.types.js';
export const jwtMiddleware =
    (role: 'USER' | 'ADMIN') =>
    async (req: AuthRequest, res: Response, next: NextFunction) => {
        const accessToken = req.cookies.accessToken;
        const refreshToken = req.cookies.refreshToken;
        // console.log(accessToken, refreshToken);

        if (!accessToken)
            return res.status(401).json({ message: 'Unauthorized' });
        try {
            const payload = verifyToken(accessToken, env.ACCESS_TOKEN_SECRET);
            console.log(payload);

            const user = await AuthRepository.getUserById(payload.id);
            // console.log(user, role);
            // if (user?.role === role) console.log('equal');

            if (user?.role !== role)
                return res
                    .status(403)
                    .json({ message: 'Unauthorised access.' });
            req.user = payload;
            console.log('after inserting data');

            next();
        } catch (error) {
            if (!refreshToken)
                return res.status(401).json({ message: 'Unauthorized' });
            try {
                const payload = verifyToken(
                    refreshToken,
                    env.REFRESH_TOKEN_SECRET,
                );
                const user = await AuthRepository.getUserById(payload.id);
                if (user?.role !== role)
                    return res
                        .status(403)
                        .json({ message: 'Unauthorised access.' });
                if (user?.refreshTokenHash !== refreshToken)
                    return res.status(403).json({ message: 'Invalid session' });
                const newAccessToken = generateAccessToken(user.id);

                res.cookie('accessToken', newAccessToken, {
                    httpOnly: true,
                    secure: true,
                    sameSite: 'strict',
                });
                req.user = payload;
                next();
            } catch (error) {
                return res.status(403).json({ message: 'Please login again' });
            }
        }
    };

// export async function verifyUserAccessToken(
//     req: AuthRequest,
//     res: Response,
//     next: NextFunction,
// ) {
//     const accessToken = req.cookies.accessToken;
//     const refreshToken = req.cookies.refreshToken;
//     if (!accessToken) return res.status(401).json({ message: 'Unauthorized' });
//     try {
//         const payload = jwt.verify(
//             accessToken,
//             env.ACCESS_TOKEN_SECRET,
//         ) as IToken;
//         req.user = payload;
//         next();
//     } catch (error) {
//         if (!refreshToken)
//             return res.status(401).json({ message: 'Session expired' });
//         try {
//             const payload = jwt.verify(
//                 refreshToken,
//                 env.REFRESH_TOKEN_SECRET,
//             ) as IToken;
//             const user = await prisma.user.findUnique({
//                 where: { email: payload.email },
//             });
//             if (user?.refreshTokenHash !== refreshToken)
//                 return res.status(403).json({ message: 'Invalid session' });
//             const newAccessToken = jwt.sign(
//                 { email: payload.email },
//                 env.ACCESS_TOKEN_SECRET,
//                 { expiresIn: env.ACCESS_TOKEN_EXPIRE_TIME as StringValue },
//             );

//             res.cookie('accessToken', newAccessToken, { httpOnly: true });
//             req.user = payload;
//             next();
//         } catch (error) {
//             return res.status(403).json({ message: 'Please login again' });
//         }
//     }
// }
