import { Request, Response, NextFunction } from "express";
declare global {
    namespace Express {
        interface Request {
            auth?: {
                userId: number;
            };
        }
    }
}
export declare function requireAuth(req: Request, res: Response, next: NextFunction): void;
