import { Router } from "express";
import {
    alterarStatusAnuncio,
    atualizarAnuncio,
    criarAnuncio,
    excluirAnuncio,
    listarAnuncios,
    listarMeusAnuncios,
    obterAnuncio,
} from "../controllers/anuncio.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { limitarAnuncios } from "../middlewares/limite.middleware.js";
import { receberImagensAnuncio } from "../middlewares/upload.middleware.js";

const router = Router();

// Qualquer visitante pode ver o feed (a Home é pública)
router.get("/", listarAnuncios);

// Deve vir ANTES de "/:id" para que "meus" não seja interpretado como ID
router.get("/meus", autenticar, listarMeusAnuncios);

// Detalhe público de um anúncio específico
router.get("/:id", obterAnuncio);

// Para publicar, editar ou excluir é preciso estar logado.
// Ordem: login -> limite de envios -> upload. Assim nada é processado para quem não está logado
// nem para quem já estourou o limite.
router.post("/", autenticar, limitarAnuncios, receberImagensAnuncio, criarAnuncio);
router.put("/:id", autenticar, receberImagensAnuncio, atualizarAnuncio);
router.patch("/:id", autenticar, receberImagensAnuncio, atualizarAnuncio);
router.patch("/:id/status", autenticar, alterarStatusAnuncio);
router.delete("/:id", autenticar, excluirAnuncio);

export default router;
