import bcrypt from "bcrypt";
import { AppError } from "../errors/AppError.js";
import * as usuarioRepository from "../repositories/usuario.repository.js";
import type { AlterarSenhaInput } from "../schemas/perfil.schema.js";
import { paraPublico, type UsuarioPublico } from "../types/usuario.js";
import {
    detectarTipoImagem,
    removerArquivoAvatar,
    salvarArquivoAvatar,
    URL_AVATARES,
} from "../utils/avatar.js";
import { CUSTO_HASH } from "./auth.service.js";

async function carregarUsuario(id: number) {
    const usuario = await usuarioRepository.buscarPorId(id);
    if (!usuario) {
        throw new AppError(401, "Usuário não encontrado.");
    }
    return usuario;
}

export async function atualizarNomeUsuario(usuarioId: number, nomeUsuario: string): Promise<UsuarioPublico> {
    const existente = await usuarioRepository.buscarPorNomeUsuario(nomeUsuario);

    // Conflito só se o nome pertence a OUTRA pessoa (manter o próprio nome é permitido)
    if (existente && existente.id !== usuarioId) {
        throw new AppError(409, "Não foi possível atualizar o perfil.", {
            nomeUsuario: "Este nome de usuário já está em uso.",
        });
    }

    try {
        await usuarioRepository.atualizarNomeUsuario(usuarioId, nomeUsuario);
    } catch (erro) {
        // Rede de segurança contra duas trocas simultâneas para o mesmo nome (UNIQUE do banco)
        if (typeof erro === "object" && erro !== null && "code" in erro && erro.code === "ER_DUP_ENTRY") {
            throw new AppError(409, "Não foi possível atualizar o perfil.", {
                nomeUsuario: "Este nome de usuário já está em uso.",
            });
        }
        throw erro;
    }

    return paraPublico(await carregarUsuario(usuarioId));
}

export async function alterarSenha(usuarioId: number, dados: AlterarSenhaInput): Promise<void> {
    const usuario = await carregarUsuario(usuarioId);

    const senhaAtualCorreta = await bcrypt.compare(dados.senhaAtual, usuario.senhaHash);
    if (!senhaAtualCorreta) {
        // 400 (e não 401) de propósito: 401 faria o front achar que a sessão expirou e deslogar o usuário.
        throw new AppError(400, "Não foi possível alterar a senha.", {
            senhaAtual: "Senha atual incorreta.",
        });
    }

    if (dados.senhaAtual === dados.novaSenha) {
        throw new AppError(400, "Não foi possível alterar a senha.", {
            novaSenha: "A nova senha deve ser diferente da atual.",
        });
    }

    const novoHash = await bcrypt.hash(dados.novaSenha, CUSTO_HASH);
    await usuarioRepository.atualizarSenha(usuarioId, novoHash);
}

export async function definirAvatar(usuarioId: number, arquivo: Buffer): Promise<UsuarioPublico> {
    const extensao = detectarTipoImagem(arquivo);
    if (!extensao) {
        throw new AppError(400, "Arquivo inválido.", {
            avatar: "Envie uma imagem JPG, PNG ou WEBP.",
        });
    }

    const usuario = await carregarUsuario(usuarioId);
    const nomeArquivo = await salvarArquivoAvatar(arquivo, extensao);
    const novaUrl = `${URL_AVATARES}/${nomeArquivo}`;

    try {
        await usuarioRepository.atualizarAvatar(usuarioId, novaUrl);
    } catch (erro) {
        // Não deixa arquivo órfão se o banco falhar
        await removerArquivoAvatar(novaUrl);
        throw erro;
    }

    // Só depois de gravar o novo é que apagamos o avatar antigo
    await removerArquivoAvatar(usuario.avatarUrl);

    return paraPublico(await carregarUsuario(usuarioId));
}

export async function removerAvatar(usuarioId: number): Promise<UsuarioPublico> {
    const usuario = await carregarUsuario(usuarioId);

    await usuarioRepository.atualizarAvatar(usuarioId, null);
    await removerArquivoAvatar(usuario.avatarUrl);

    return paraPublico(await carregarUsuario(usuarioId));
}