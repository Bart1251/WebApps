"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET)
    throw new Error("JWT_SECRET missing");
function requireAuth(req, res, next) {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Token not found" });
        return;
    }
    try {
        const payload = jsonwebtoken_1.default.verify(header.slice(7), JWT_SECRET, {
            algorithms: ["HS256"],
        });
        const userId = Number(payload.sub);
        if (!Number.isSafeInteger(userId))
            throw new Error("Wrong sub");
        req.auth = { userId };
        next();
    }
    catch {
        res.status(401).json({ error: "Invalid token" });
    }
}
