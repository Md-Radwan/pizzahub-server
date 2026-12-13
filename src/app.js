import express from "express";
import cors from "cors";

import { toNodeHandler } from "better-auth/node";

import { env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";

import { auth } from "./auth/auth.js";
import apiRoutes from "./routes/index.js";

import notFound from "./middleware/not-found.js";
import errorHandler from "./middleware/error-handler.js";

const app = express();

app.disable("x-powered-by");

// Allowed frontend origins
const allowedOrigins = env.CLIENT_URL
  .split(",")
  .map((origin) => origin.trim());

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      const error = new Error("Origin not allowed by CORS.");
      error.statusCode = 403;

      return callback(error);
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// Ensure MongoDB is connected before handling requests
app.use(async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    next(error);
  }
});

// Better Auth routes
// IMPORTANT: Mount before express.json()
app.all("/api/auth/*splat", toNodeHandler(auth));

// Body parsing middleware
app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to PizzaHub API.",
  });
});

// Application API routes
app.use("/api/v1", apiRoutes);

// Handle undefined routes
app.use(notFound);

// Global error handling
app.use(errorHandler);

export default app;
