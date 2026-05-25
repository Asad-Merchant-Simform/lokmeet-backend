import type { Request } from 'express';

export interface IToken {
    id: string;
}

export interface AuthRequest extends Request {
    user: IToken;
}
