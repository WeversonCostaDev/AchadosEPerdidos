import { AppError } from "../errors/AppError.js";
import * as relatoRepository from "../repositories/relato.repository.js";
import type { FiltroRelatos } from "../repositories/relato.repository.js";
import type { AtualizarRelatoInput, CriarRelatoInput } from "../schemas/relato.schema.js";
import type { Relato } from "../types/relato.js";
import { removerArquivosAnexos, salvarArquivoAnexo } from "../utils/anexos.js";
import { detectarTipoImagem, type ExtensaoImagem } from "../utils/avatar.js";

async function carregarRelato(id: number): Promise<Relato> {
    const relato = await relatoRepository.buscarPorId(id);
    if (!relato) {
        throw new AppError(404, "Relato não encontrado.");
    }
    return relato;
}

// ---- usuário comum ----

export async function criar(usuarioId: number, dados: CriarRelatoInput, arquivos: Express.Multer.File[]): Promise<Relato> {
    // 1) Valida o conteúdo REAL de cada imagem antes de gravar qualquer coisa em disco
    const imagens: { buffer: Buffer; extensao: ExtensaoImagem }[] = [];
    for (const arquivo of arquivos) {
        const extensao = detectarTipoImagem(arquivo.buffer);
        if (!extensao) {
            throw new AppError(400, "Arquivo inválido.", {
                anexos: "Envie apenas imagens JPG, PNG ou WEBP.",
            });
        }
        imagens.push({ buffer: arquivo.buffer, extensao });
    }

    // 2) Grava os arquivos e o relato. Se algo falhar, apaga o que já foi gravado.
    const urls: string[] = [];
    try {
        for (const imagem of imagens) {
            urls.push(await salvarArquivoAnexo(imagem.buffer, imagem.extensao));
        }

        const id = await relatoRepository.criar(
            {
                usuarioId,
                tipo: dados.tipo,
                titulo: dados.titulo,
                descricao: dados.descricao,
                pagina: dados.pagina,
            },
            urls,
        );
        return await carregarRelato(id);
    } catch (erro) {
        await removerArquivosAnexos(urls);
        throw erro;
    }
}

// ---- administrador (e listagem dos próprios relatos) ----

export function listar(filtro: FiltroRelatos) {
    return relatoRepository.listar(filtro);
}

export function obter(id: number): Promise<Relato> {
    return carregarRelato(id);
}

export async function atualizar(adminId: number, id: number, dados: AtualizarRelatoInput): Promise<Relato> {
    await carregarRelato(id); // garante o 404 antes de alterar
    await relatoRepository.atualizar(id, {
        status: dados.status,
        resposta: dados.resposta === "" ? undefined : dados.resposta,
        resolvidoPor: adminId,
    });
    return carregarRelato(id);
}
