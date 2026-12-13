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

// Converte um parâmetro de rota (ex.: /usuarios/:id) em número inteiro positivo.
export function lerId(valor: unknown): number {
    if (typeof valor !== "string" || !/^\d+$/.test(valor)) {
        throw new AppError(400, "ID inválido.");
    }
    const id = Number(valor);
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new AppError(400, "ID inválido.");
    }
    return id;
}
