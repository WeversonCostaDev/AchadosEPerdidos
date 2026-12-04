import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";
import { alterarSenhaSchema, atualizarPerfilSchema } from "../schemas/perfil.schema.js";
import * as perfilService from "../services/perfil.service.js";
import { exigirUsuario } from "../utils/requisicao.js";

// GET /api/perfil
export function obterPerfil(request: Request, response: Response) {
    response.status(200).json({ usuario: exigirUsuario(request) });
}

// PUT /api/perfil   { nomeUsuario }
export async function atualizarPerfil(request: Request, response: Response) {
    const { id } = exigirUsuario(request);
    const dados = atualizarPerfilSchema.parse(request.body);
    const usuario = await perfilService.atualizarNomeUsuario(id, dados.nomeUsuario);

    response.status(200).json({ mensagem: "Perfil atualizado com sucesso.", usuario });
}

// PUT /api/perfil/senha   { senhaAtual, novaSenha }
export async function alterarSenha(request: Request, response: Response) {
    const { id } = exigirUsuario(request);
    const dados = alterarSenhaSchema.parse(request.body);
    await perfilService.alterarSenha(id, dados);

    response.status(200).json({ mensagem: "Senha alterada com sucesso." });
}

// PUT /api/perfil/avatar   (multipart/form-data, campo "avatar")
export async function enviarAvatar(request: Request, response: Response) {
    console.log("Arquivo recebido:", request.file);
    console.log("Content-Type:", request.headers["content-type"]);

    const { id } = exigirUsuario(request);

    if (!request.file) {
        throw new AppError(400, "Arquivo não enviado.", {
            avatar: "Envie uma imagem no campo 'avatar'.",
        });
    }

    const usuario = await perfilService.definirAvatar(id, request.file.buffer);
    response.status(200).json({ mensagem: "Avatar atualizado com sucesso.", usuario });
}

// DELETE /api/perfil/avatar
export async function removerAvatar(request: Request, response: Response) {
    const { id } = exigirUsuario(request);
    const usuario = await perfilService.removerAvatar(id);

    response.status(200).json({ mensagem: "Avatar removido com sucesso.", usuario });
}