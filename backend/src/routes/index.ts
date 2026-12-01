import { Router } from "express";
import authRoutes from "./auth.routes.js";
import healthRoutes from "./health.routes.js";

const router = Router();

// Cada módulo novo (perfil, admin) será registrado aqui.
router.use("/health", healthRoutes);
router.use("/auth", authRoutes);

export default router;