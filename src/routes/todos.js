import { Router } from "express";
import { getAuth } from "@clerk/express";
import prisma from "../lib/prisma.js";

const router = Router();

/* =======================
   GET ALL TODOS
======================= */
router.get("/", async (req, res) => {
  try {
    const { userId } = getAuth(req);

    const todos = await prisma.todo.findMany({
      where: { userId },
    });

    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =======================
   CREATE TODO
======================= */
router.post("/", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const { title } = req.body;

    const todo = await prisma.todo.create({
      data: {
        title,
        userId,
        completed: false,
      },
    });

    res.status(201).json(todo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =======================
   TOGGLE TICK (UPDATE)
======================= */
router.patch("/:id", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const { id } = req.params;

    const todo = await prisma.todo.findUnique({
      where: { id },
    });

    if (!todo || todo.userId !== userId) {
      return res.status(403).json({ error: "Not allowed" });
    }

    const updatedTodo = await prisma.todo.update({
      where: { id },
      data: {
        completed: !todo.completed,
      },
    });

    res.json(updatedTodo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =======================
   DELETE TODO
======================= */
router.delete("/:id", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const { id } = req.params;

    const todo = await prisma.todo.findUnique({
      where: { id },
    });

    if (!todo || todo.userId !== userId) {
      return res.status(403).json({ error: "Not allowed" });
    }

    await prisma.todo.delete({
      where: { id },
    });

    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;