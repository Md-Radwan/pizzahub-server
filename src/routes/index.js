import { Router } from "express";
import { env } from "../config/env.js";

const router = Router();

// API Health Check
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PizzaHub API is running successfully.",
    data: {
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
