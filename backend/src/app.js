import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import healthRoutes from "./routes/health.routes.js";
import deploymentRoutes from "./routes/deployment.routes.js";

const app = express();

app.use(helmet());

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json());

app.use(morgan("dev"));

// Root endpoint
app.get("/", (req, res) => {
    res.json({
        name: "CloudForge",
        description: "Hybrid Cloud Deployment Platform",
        version: "0.1.0"
    });
});

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/deployments", deploymentRoutes);

// Handle unknown endpoints
app.use((req, res) => {
    res.status(404).json({
        error: "Endpoint not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        error: "Internal server error"
    });
});

export default app;