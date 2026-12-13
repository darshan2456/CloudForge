import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
    res.status(200).json({
        service: "CloudForge API",
        status: "healthy",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

export default router;
