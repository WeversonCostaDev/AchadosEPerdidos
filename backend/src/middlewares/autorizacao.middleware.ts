import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.js";

// Deve vir DEPOIS de "autenticar" (que preenche request.usuario com o perfil lido do banco).
export function exigirAdmin(request: Request, _response: Response, next: NextFunction) {
    if (request.usuario?.perfil !== "admin") {
        throw new AppError(403, "Acesso restrito a administradores.");
    }
    next();
}
