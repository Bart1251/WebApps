import { Request, Response, Router } from "express";
import { Order } from "../models/Order";
import { requireAuth } from "shared";


const router = Router();

router.get("/", requireAuth, async (req : Request, res : Response) => {
    try {
        const userId = req.auth!.userId;
        res.status(200).json(await Order.findAll({ where: { userId: userId }}));
    } catch (err) {
        res.status(400).json({ error: (err as Error).message });
    }
});

router.post("/", requireAuth, async (req : Request, res : Response) => {
    try {
        const { bookId, quantity } = req.body;
        const userId = req.auth!.userId;
        if ((await fetch(`http://localhost:3001/api/books/${bookId}`)).status != 200)
            return res.status(400).json({ error: "Ordered book does not exist" });
        const order = await Order.create({ userId, bookId, quantity });
        res.status(201).json({ id: order.id });
    } catch (err) {
        res.status(400).json({ error: (err as Error).message });
    }
});

router.patch("/:orderId", requireAuth, async (req : Request, res : Response) => {
    try {
        const { orderId } = req.params;
        const { bookId, quantity } = req.body ?? {};
        const changes: { bookId?: number, quantity?: number } = {};
        if (bookId !== undefined) {
            changes.bookId = bookId;
            if ((await fetch(`http://localhost:3001/api/books/${bookId}`)).status != 200)
                return res.status(400).json({ error: "Ordered book does not exist" });
        }
        if (quantity !== undefined)
            changes.quantity = quantity;
        if (Object.keys(changes).length === 0)
            return res.status(400).json({ error: "No valid fields to update" });
        const order = await Order.findByPk(Number(orderId));
        if (!order)
            return res.status(404).json({ error: "Order not found" });
        if (order.userId !== req.auth!.userId)
            return res.status(403).json({ error: "Order belongs to another user" });
        await order.update(changes);
        res.status(200).send();
    } catch (err) {
        res.status(400).json({ error: (err as Error).message });
    }
});

router.delete("/:orderId", requireAuth, async (req : Request, res : Response) => {
    try {
        const { orderId } = req.params;
        const order = await Order.findByPk(Number(orderId));
        if (!order)
            return res.status(404).json({ error: `Order not found` });
        if (order.userId !== req.auth!.userId)
            return res.status(403).json({ error: "Order belongs to another user"});
        await order.destroy();
        res.status(204).send();
    } catch (err) {
        res.status(400).json({ error: (err as Error).message });
    }
});

export default router;