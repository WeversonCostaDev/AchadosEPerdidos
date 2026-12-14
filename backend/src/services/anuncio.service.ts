import { AppError } from "../errors/AppError.js";
import { MAXIMO_ANEXOS } from "../middlewares/upload.middleware.js";
import * as anuncioRepository from "../repositories/anuncio.repository.js";
import type { CamposAtualizacaoAnuncio, FiltroAnuncios } from "../repositories/anuncio.repository.js";
import type { AtualizarAnuncioInput, CriarAnuncioInput } from "../schemas/anuncio.schema.js";
import type { Anuncio, StatusAnuncio } from "../types/anuncio.js";
import { detectarTipoImagem, type ExtensaoImagem } from "../utils/avatar.js";
import { removerFotos, salvarFoto } from "../utils/fotos.js";

function validarImagens(arquivos: Express.Multer.File[]): { buffer: Buffer; extensao: ExtensaoImagem }[] {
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
    return imagens;
}

async function carregarAnuncio(id: number): Promise<Anuncio> {
    const anuncio = await anuncioRepository.buscarPorId(id);
    if (!anuncio) {
        throw new AppError(404, "Anúncio não encontrado.");
    }
    return anuncio;
}

export async function criar(usuarioId: number, dados: CriarAnuncioInput, arquivos: Express.Multer.File[]): Promise<Anuncio> {
    // 1) Valida o conteúdo REAL de cada imagem antes de gravar qualquer coisa em disco
    const imagens = validarImagens(arquivos);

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

export function obter(id: number): Promise<Anuncio> {
    return carregarAnuncio(id);
}

export async function atualizar(
    usuarioId: number,
    id: number,
    dados: AtualizarAnuncioInput,
    arquivos: Express.Multer.File[],
): Promise<Anuncio> {
    const anuncio = await carregarAnuncio(id);
    if (anuncio.autor.id !== usuarioId) {
        throw new AppError(403, "Você não tem permissão para alterar este anúncio.");
    }

    const { imagensRemover, ...camposTexto } = dados;
    const removerUnicas = Array.from(new Set(imagensRemover ?? []));
    const temCampoTexto = Object.values(camposTexto).some((valor) => valor !== undefined);

    if (!temCampoTexto && removerUnicas.length === 0 && arquivos.length === 0) {
        throw new AppError(400, "Envie ao menos um campo ou imagem para atualizar.");
    }

    // Garante que todas as imagens pedidas para remoção realmente pertencem a este anúncio
    const imagensAtuais = new Set(anuncio.imagens);
    for (const url of removerUnicas) {
        if (!imagensAtuais.has(url)) {
            throw new AppError(400, "Imagem não encontrada neste anúncio.", {
                imagensRemover: "Uma ou mais imagens informadas não pertencem a este anúncio.",
            });
        }
    }

    const totalFinal = anuncio.imagens.length - removerUnicas.length + arquivos.length;
    if (totalFinal > MAXIMO_ANEXOS) {
        throw new AppError(400, "Limite de imagens excedido.", {
            imagens: `Cada anúncio pode ter no máximo ${MAXIMO_ANEXOS} imagens.`,
        });
    }

    // Valida os bytes reais de todas as novas fotos antes de salvar qualquer arquivo
    const novasImagensValidadas = validarImagens(arquivos);
    const campos: CamposAtualizacaoAnuncio = camposTexto;

    const novasUrls: string[] = [];
    try {
        for (const imagem of novasImagensValidadas) {
            novasUrls.push(await salvarFoto(imagem.buffer, imagem.extensao));
        }

        await anuncioRepository.atualizar(id, campos, removerUnicas, novasUrls);
    } catch (erro) {
        await removerFotos(novasUrls);
        throw erro;
    }

    // Só apaga os arquivos antigos do disco depois que o banco confirmou a atualização
    if (removerUnicas.length > 0) {
        await removerFotos(removerUnicas);
    }

    return carregarAnuncio(id);
}

// Se "usuarioId" for informado, exige que seja o autor (rota do usuário).
// Quando omitido, permite ação administrativa (rota /api/admin/anuncios).
export async function alterarStatus(id: number, status: StatusAnuncio, usuarioId?: number): Promise<Anuncio> {
    const anuncio = await carregarAnuncio(id);
    if (usuarioId !== undefined && anuncio.autor.id !== usuarioId) {
        throw new AppError(403, "Você não tem permissão para alterar este anúncio.");
    }

    if (anuncio.status !== status) {
        await anuncioRepository.atualizarStatus(id, status);
    }

    return carregarAnuncio(id);
}

// Se "usuarioId" for informado, exige que seja o autor (rota do usuário).
// Quando omitido, permite exclusão administrativa (rota /api/admin/anuncios).
export async function excluir(id: number, usuarioId?: number): Promise<void> {
    const anuncio = await carregarAnuncio(id);
    if (usuarioId !== undefined && anuncio.autor.id !== usuarioId) {
        throw new AppError(403, "Você não tem permissão para excluir este anúncio.");
    }

    await anuncioRepository.excluir(id);
    await removerFotos(anuncio.imagens);
}
