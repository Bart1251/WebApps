import { Request, Response, Router } from "express";
import { User } from "../models/User";
import { hash, compare } from "bcrypt";
import jwt from "jsonwebtoken";


const router = Router();

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET missing");

router.post("/register/", async (req : Request, res : Response) => {
    try {
        const { email, password } = req.body;
        if (await User.findOne({ where: { email: email }}))
            return res.status(400).json({ error: "User with that email already exists"})
        const passwordHash = await hash(password, 10);
        const user = await User.create({ email, password: passwordHash });
        res.status(201).json({ id: user.id });
    } catch (err) {
        res.status(400).json({ error: (err as Error).message });
    }
});

router.post("/login/", async (req : Request, res : Response) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email: email }});
        if (!user || !await compare(password, user.password))
            return res.status(400).json({ error: "Wrong credentials"});
        const token = jwt.sign(
            { sub: String(user.id) },
            JWT_SECRET,
            { algorithm: "HS256", expiresIn: "15m" }
        );
        res.status(200).json({ token });
    } catch (err) {
        res.status(400).json({ error: (err as Error).message });
    }
});


export default router;