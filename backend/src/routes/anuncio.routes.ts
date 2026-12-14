import { Router } from "express";
import { criarAnuncio, listarAnuncios } from "../controllers/anuncio.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { limitarAnuncios } from "../middlewares/limite.middleware.js";
import { receberImagensAnuncio } from "../middlewares/upload.middleware.js";

const router = Router();

// Qualquer visitante pode ver o feed (a Home é pública)
router.get("/", listarAnuncios);

// Para publicar é preciso estar logado.
// Ordem: login -> limite de envios -> upload. Assim nada é processado para quem não está logado
// nem para quem já estourou o limite.
router.post("/", autenticar, limitarAnuncios, receberImagensAnuncio, criarAnuncio);

export default router;