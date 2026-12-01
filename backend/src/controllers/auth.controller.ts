import type { Request, Response } from "express";
import { cadastroSchema } from "../schemas/auth.schema.js";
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