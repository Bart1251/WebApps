import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET)
    throw new Error("JWT_SECRET missing");

declare global {
    namespace Express {
        interface Request {
            auth?: { userId: number };
        }
    }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Token not found" });
        return;
    }

    try {
        const payload = jwt.verify(header.slice(7), JWT_SECRET!, {
            algorithms: ["HS256"],
        }) as jwt.JwtPayload;

        const userId = Number(payload.sub);
        if (!Number.isSafeInteger(userId)) throw new Error("Wrong sub");

        req.auth = { userId };
        next();
    } catch {
        res.status(401).json({ error: "Invalid token" });
    }
}