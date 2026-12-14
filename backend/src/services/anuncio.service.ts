import { AppError } from "../errors/AppError.js";
import * as anuncioRepository from "../repositories/anuncio.repository.js";
import type { FiltroAnuncios } from "../repositories/anuncio.repository.js";
import type { CriarAnuncioInput } from "../schemas/anuncio.schema.js";
import type { Anuncio } from "../types/anuncio.js";
import { detectarTipoImagem, type ExtensaoImagem } from "../utils/avatar.js";
import { removerFotos, salvarFoto } from "../utils/fotos.js";

export async function criar(usuarioId: number, dados: CriarAnuncioInput, arquivos: Express.Multer.File[]): Promise<Anuncio> {
    // 1) Valida o conteúdo REAL de cada imagem antes de gravar qualquer coisa em disco
    const imagens: { buffer: Buffer; extensao: ExtensaoImagem }[] = [];
    for (const arquivo of arquivos) {
        const extensao = detectarTipoImagem(arquivo.buffer);
        if (!extensao) {
            throw new AppError(400, "Arquivo inválido.", {
                imagens: "Envie apenas imagens JPG, PNG ou WEBP.",
            });
        }
        imagens.push({ buffer: arquivo.buffer, extensao });
    }

    // 2) Grava as fotos e o anúncio. Se algo falhar, apaga o que já foi gravado.
    const urls: string[] = [];
    try {
        for (const imagem of imagens) {
            urls.push(await salvarFoto(imagem.buffer, imagem.extensao));
        }

        const id = await anuncioRepository.criar({ usuarioId, ...dados }, urls);
        const anuncio = await anuncioRepository.buscarPorId(id);
        if (!anuncio) {
            throw new Error("Anúncio criado mas não encontrado no banco.");
        }
        return anuncio;
    } catch (erro) {
        await removerFotos(urls);
        throw erro;
    }
}

export function listar(filtro: FiltroAnuncios) {
    return anuncioRepository.listar(filtro);
}