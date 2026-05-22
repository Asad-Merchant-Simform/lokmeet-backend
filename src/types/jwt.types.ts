import type { Request } from 'express';

export interface IToken {
    email: string;
}

export interface AuthRequest extends Request {
    user?: IToken;
}
