import { Router } from "express";
import authRoutes from "./auth.routes.js";
import healthRoutes from "./health.routes.js";
import perfilRoutes from "./perfil.routes.js";

const router = Router();

// Cada módulo novo (admin) será registrado aqui.
router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/perfil", perfilRoutes);

export default router;