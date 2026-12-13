import { Router } from "express";
import {
    alterarSenha,
    atualizarPerfil,
    enviarAvatar,
    obterPerfil,
    removerAvatar,
} from "../controllers/perfil.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { limitarTrocaSenha } from "../middlewares/limite.middleware.js";
import { receberAvatar } from "../middlewares/upload.middleware.js";

const router = Router();

// Todas as rotas de perfil exigem usuário logado.
// "autenticar" vem ANTES do upload para não processar arquivo de quem não está logado.
router.use(autenticar);

router.get("/", obterPerfil);
router.put("/", atualizarPerfil);
router.patch("/", atualizarPerfil);
router.put("/senha", limitarTrocaSenha, alterarSenha);
router.put("/avatar", receberAvatar, enviarAvatar);
router.delete("/avatar", removerAvatar);

export default router;