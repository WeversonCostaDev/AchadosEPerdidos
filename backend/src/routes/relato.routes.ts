import { Router } from "express";
import { criarRelato, listarMeusRelatos } from "../controllers/relato.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { limitarRelatos } from "../middlewares/limite.middleware.js";
import { receberAnexos } from "../middlewares/upload.middleware.js";

const router = Router();

router.use(autenticar);

// Ordem: login -> limite de envios -> upload. Assim nada é processado para quem não está logado
// nem para quem já estourou o limite.
router.post("/", limitarRelatos, receberAnexos, criarRelato);
router.get("/", listarMeusRelatos);

export default router;
