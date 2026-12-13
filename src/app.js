import express from "express";
import cors from "cors";

import { env } from "./config/env.js";
import apiRoutes from "./routes/index.js";

import notFound from "./middleware/not-found.js";
import errorHandler from "./middleware/error-handler.js";

const app = express();

// Disable Express technology header
app.disable("x-powered-by");

// Allowed frontend origins
const allowedOrigins = env.CLIENT_URL
  .split(",")
  .map((origin) => origin.trim());

const corsOptions = {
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
};

// Global middlewares
app.use(cors(corsOptions));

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

// API routes
app.use("/api/v1", apiRoutes);

// Handle undefined routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;
