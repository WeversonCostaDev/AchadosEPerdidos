import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import { cadastroSchema, loginSchema } from "../schemas/auth.schema.js";
import * as authService from "../services/auth.service.js";

// POST /api/auth/register
// No Express 5, erros lançados aqui (inclusive em funções async) vão
// automaticamente para o middleware de erros.
export async function cadastrar(request: Request, response: Response) {
    const dados = cadastroSchema.parse(request.body);
    const usuario = await authService.cadastrar(dados);

    response.status(201).json({
        mensagem: "Cadastro realizado com sucesso.",
        usuario,
    });
}

// POST /api/auth/login
export async function entrar(request: Request, response: Response) {
    const dados = loginSchema.parse(request.body);
    const { token, usuario } = await authService.entrar(dados);

    response.status(200).json({
        mensagem: "Login realizado com sucesso.",
        token,
        usuario,
    });
}

// GET /api/auth/me  (rota protegida)
// Devolve o usuário dono do token. O front usa isso para restaurar a sessão ao recarregar a página.
export function obterUsuarioLogado(request: Request, response: Response) {
    if (!request.usuario) {
        throw new AppError(401, "Token de autenticação não informado.");
    }
    response.status(200).json({ usuario: request.usuario });
}