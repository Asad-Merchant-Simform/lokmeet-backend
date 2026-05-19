import { env } from '../config/env.js'
import jwt from 'jsonwebtoken'
import type { StringValue } from 'ms'
import type { Request, Response, NextFunction } from 'express'

interface IToken {
    email: string,
    role: 'USER' | 'ADMIN'
}

interface AuthRequest extends Request {
    user?: IToken
}

export function generateJWTtoken(payload: IToken): string {
    const token = jwt.sign(
        payload, 
        env.JWT_SECRET, 
        { expiresIn: env.JWT_EXPIRE_TIME as StringValue }
    )
    return token
}


export function verifyUserToken(req: AuthRequest, res: Response, next: NextFunction) {
    const auth = req.headers.authorization
    const token = auth && auth.split(' ')[1]

    if(!token) return res.status(401).json({ message: "No token provided" });
    try {
        const payload = jwt.verify(token, env.JWT_SECRET) as IToken
        req.user = payload
        next()
    } catch (error) {
        return res.status(401).json({ message: "Invalid token"})
    }
}

export function verifyAdminToken(req: AuthRequest, res: Response, next: NextFunction) {
    const auth = req.headers.authorization
    const token = auth && auth.split(' ')[1]

    if(!token) return res.status(401).json({ message: "No token provided" });
    try {
        const payload = jwt.verify(token, env.JWT_SECRET) as IToken
        console.log(payload);
        
        if(payload.role !== 'ADMIN') return res.status(403).json({ message: "Access denied: Admins only" })
        req.user = payload
        next()
    } catch (error) {
        return res.json({ message: "Invalid token"})
    }
}

