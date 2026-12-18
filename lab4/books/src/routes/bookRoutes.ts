import { Request, Response, Router } from "express";
import { Book } from "../models/Book";
import { requireAuth } from "shared";


const router = Router();

router.get("/", async (req : Request, res : Response) => {
    try {
        res.status(200).json(await Book.findAll());
    } catch (err) {
        res.status(400).json({ error: (err as Error).message });
    }
});

router.get("/:bookId", async (req : Request, res : Response) => {
    try {
        const { bookId } = req.params;
        const book = await Book.findByPk(Number(bookId));
        if (!book)
            return res.status(404).json({ error: `Book not found` });
        res.status(200).json(book);
    } catch (err) {
        res.status(400).json({ error: (err as Error).message });
    }
});

router.post("/", requireAuth, async (req : Request, res : Response) => {
    try {
        const { title, author, year } = req.body;
        const book = await Book.create({ title, author, year });
        res.status(201).json({ id: book.id });
    } catch (err) {
        res.status(400).json({ error: (err as Error).message });
    }
});

router.delete("/:bookId", requireAuth, async (req : Request, res : Response) => {
    try {
        const bookId = Number(req.params.bookId);
        const book = await Book.findByPk(bookId);
        if (!book)
            return res.status(404).json({ error: `Book not found` });
        await book.destroy();
        res.status(204).send();
    } catch (err) {
        res.status(400).json({ error: (err as Error).message });
    }
});

export default router;