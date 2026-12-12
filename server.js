import "dotenv/config";
import express from "express";
import morgan from "morgan";

import plantRouter from "./routes/plantRoutes.js";
import { connectDatabase } from "./data/mongoClient.js";

const app = express();

const PORT = process.env.PORT ?? 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:4200";

// Allow the configured Angular app to send and receive HttpOnly session cookies.
app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin && origin !== CLIENT_ORIGIN) {
    return res.status(403).json({
      status: "fail",
      message: "This application origin is not allowed",
    });
  }

  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
  }

  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

// Limit JSON request sizes before parsing request bodies.
app.use(express.json({ limit: "10kb" }));

// Plant API routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/plants", plantRouter);

// Handle routes that do not exist
app.use((req, res) => {
  res.status(404).json({
    status: "fail",
    message: "Route not found",
  });
});

// Error handling
app.use((error, req, res, next) => {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    status: "error",
    message:
      process.env.NODE_ENV === "development"
        ? error.message
        : "Server error",
  });
});

async function startServer() {
  try {
    await connectDatabase();
    // Start server
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("could not start the application:", error.message);
    process.exit(1);
  }
}

startServer();