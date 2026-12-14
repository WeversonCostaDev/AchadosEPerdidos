import { pool } from "../config/database.js";
import { AppError } from "../errors/AppError.js";
import * as relatoRepository from "../repositories/relato.repository.js";
import * as usuarioRepository from "../repositories/usuario.repository.js";
import type { FiltroUsuarios } from "../repositories/usuario.repository.js";
import { paraPublico, type StatusUsuario, type Usuario, type UsuarioPublico } from "../types/usuario.js";
import { removerArquivoAvatar } from "../utils/avatar.js";
import * as anuncioRepository from "../repositories/anuncio.repository.js";
import { removerFotos } from "../utils/fotos.js";

async function carregarUsuario(id: number): Promise<Usuario> {
    const usuario = await usuarioRepository.buscarPorId(id);
    if (!usuario) {
        throw new AppError(404, "Usuário não encontrado.");
    }
    return usuario;
}

// Ações de manutenção (bloquear/excluir) só valem para contas de usuários comuns.
// Isso também impede que um admin bloqueie ou exclua a si mesmo (ele é admin).
async function carregarUsuarioComum(id: number): Promise<Usuario> {
    const usuario = await carregarUsuario(id);
    if (usuario.perfil === "admin") {
        throw new AppError(403, "Não é possível alterar contas de administradores.");
    }
    return usuario;
}

export async function listarUsuarios(filtro: FiltroUsuarios) {
    const { itens, total } = await usuarioRepository.listar(filtro);
    return { usuarios: itens.map(paraPublico), total };
}

export async function obterUsuario(id: number): Promise<UsuarioPublico> {
    return paraPublico(await carregarUsuario(id));
}

export async function alterarStatusUsuario(id: number, status: StatusUsuario): Promise<UsuarioPublico> {
    const usuario = await carregarUsuarioComum(id);

    if (usuario.status !== status) {
        await usuarioRepository.atualizarStatus(id, status);
    }

    return paraPublico(await carregarUsuario(id));
}

export async function excluirUsuario(id: number): Promise<void> {
    const usuario = await carregarUsuarioComum(id);
    // O banco apaga os anúncios junto com a conta; guardamos os endereços das fotos antes,
    // para apagar também os arquivos do disco.
    const fotosDosAnuncios = await anuncioRepository.listarImagensDoUsuario(id);

    await usuarioRepository.excluir(id);
    // Depois de excluir do banco, apaga também a imagem de avatar e as fotos dos anúncios.
    // Os relatos do usuário continuam existindo, sem autor (histórico).
    await removerArquivoAvatar(usuario.avatarUrl);
    await removerFotos(fotosDosAnuncios);
}

// Painel de monitoramento do funcionamento da plataforma ("Visão geral").
export async function statusDoSistema() {
    const inicioConsulta = performance.now();
    await pool.query("SELECT 1");
    const latenciaMs = Math.round(performance.now() - inicioConsulta);

    const [usuarios, relatos, anuncios] = await Promise.all([
        usuarioRepository.resumir(),
        relatoRepository.resumir(),
        anuncioRepository.resumir(),
    ]);

    return {
        sistema: {
            status: "online",
            iniciadoEm: new Date(Date.now() - process.uptime() * 1000).toISOString(),
            uptimeSegundos: Math.round(process.uptime()),
            versaoNode: process.version,
            memoriaMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
        },
        banco: { status: "conectado", latenciaMs },
        usuarios,
        relatos,
        anuncios,
        verificadoEm: new Date().toISOString(),
    };
}
