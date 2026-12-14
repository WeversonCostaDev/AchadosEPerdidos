import { Router } from "express";
import adminRoutes from "./admin.routes.js";
import anuncioRoutes from "./anuncio.routes.js";
import authRoutes from "./auth.routes.js";
import healthRoutes from "./health.routes.js";
import perfilRoutes from "./perfil.routes.js";
import relatoRoutes from "./relato.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/perfil", perfilRoutes);
router.use("/relatos", relatoRoutes);
router.use("/anuncios", anuncioRoutes);
router.use("/admin", adminRoutes);

export default router;