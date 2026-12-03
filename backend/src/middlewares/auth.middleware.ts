import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import * as usuarioRepository from "../repositories/usuario.repository.js";
import { paraPublico } from "../types/usuario.js";
import { verificarToken } from "../utils/token.js";

// Protege rotas: exige o cabeçalho "Authorization: Bearer <token>".
// Em caso de sucesso, deixa o usuário logado em request.usuario.
export async function autenticar(request: Request, _response: Response, next: NextFunction) {
    const cabecalho = request.headers.authorization;

    if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
        throw new AppError(401, "Token de autenticação não informado.");
    }

    const token = cabecalho.slice("Bearer ".length).trim();
    const usuarioId = verificarToken(token);

    const usuario = await usuarioRepository.buscarPorId(usuarioId);
    if (!usuario) {
        throw new AppError(401, "Usuário não encontrado.");
    }
    if (usuario.status === "bloqueado") {
        throw new AppError(403, "Sua conta está bloqueada. Entre em contato com o administrador.");
    }

    request.usuario = paraPublico(usuario);
    next();
}