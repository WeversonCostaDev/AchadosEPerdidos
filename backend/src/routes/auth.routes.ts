import { Router } from "express";
import { cadastrar, entrar, obterUsuarioLogado } from "../controllers/auth.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";
import { limitarCadastro, limitarLogin } from "../middlewares/limite.middleware.js";

const router = Router();
router.post("/register", limitarCadastro, cadastrar);
router.post("/login", limitarLogin, entrar);
router.get("/me", autenticar, obterUsuarioLogado);

export default router;