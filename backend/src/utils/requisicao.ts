import type { Request } from "express";
import { AppError } from "../errors/AppError.js";
import type { UsuarioPublico } from "../types/usuario.js";

// Devolve o usuário logado. Só deve ser usado em rotas que passam pelo middleware "autenticar".
export function exigirUsuario(request: Request): UsuarioPublico {
    if (!request.usuario) {
        throw new AppError(401, "Token de autenticação não informado.");
    }
    return request.usuario;
}