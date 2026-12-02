import { Router } from "express";
import { cadastrar, entrar, obterUsuarioLogado } from "../controllers/auth.controller.js";
import { autenticar } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", cadastrar);
router.post("/login", entrar);
router.get("/me", autenticar, obterUsuarioLogado);

export default router;