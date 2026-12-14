import { Router } from "express";
import {
    alterarStatusAnuncio,
    alterarStatusUsuario,
    atualizarRelato,
    excluirAnuncio,
    excluirUsuario,
    listarAnuncios,
    listarRelatos,
    listarUsuarios,
    obterAnuncio,
    obterRelato,
    obterUsuario,
    statusDoSistema,
} from "../controllers/admin.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { exigirAdmin } from "../middlewares/autorizacao.middleware.js";

const router = Router();

// Tudo em /api/admin exige: 1) estar logado  2) ser administrador (nesta ordem)
router.use(autenticar, exigirAdmin);

router.get("/status", statusDoSistema);

router.get("/usuarios", listarUsuarios);
router.get("/usuarios/:id", obterUsuario);
router.patch("/usuarios/:id/status", alterarStatusUsuario);
router.delete("/usuarios/:id", excluirUsuario);

router.get("/relatos", listarRelatos);
router.get("/relatos/:id", obterRelato);
router.patch("/relatos/:id", atualizarRelato);

router.get("/anuncios", listarAnuncios);
router.get("/anuncios/:id", obterAnuncio);
router.patch("/anuncios/:id/status", alterarStatusAnuncio);
router.delete("/anuncios/:id", excluirAnuncio);

export default router;
