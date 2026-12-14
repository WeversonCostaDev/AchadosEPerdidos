import type { Request, Response } from "express";
import {
    alterarStatusAnuncioSchema,
    atualizarAnuncioSchema,
    criarAnuncioSchema,
    listarAnunciosQuerySchema,
    listarMeusAnunciosQuerySchema,
} from "../schemas/anuncio.schema.js";
import * as anuncioService from "../services/anuncio.service.js";
import { calcularDeslocamento, montarPaginacao } from "../utils/paginacao.js";
import { exigirUsuario, lerId } from "../utils/requisicao.js";

// POST /api/anuncios   (multipart/form-data: tipo, titulo, categoria, descricao, local, data, imagens[] até 3)
export async function criarAnuncio(request: Request, response: Response) {
    const { id } = exigirUsuario(request);
    const dados = criarAnuncioSchema.parse(request.body);
    // Com upload.array(), request.files é uma lista (ou undefined se vier JSON, sem arquivos)
    const arquivos = Array.isArray(request.files) ? request.files : [];

    const anuncio = await anuncioService.criar(id, dados, arquivos);
    response.status(201).json({ mensagem: "Anúncio publicado com sucesso.", anuncio });
}

// GET /api/anuncios?tipo=&categoria=&busca=&pagina=&limite=   (público: a Home mostra o feed a visitantes)
export async function listarAnuncios(request: Request, response: Response) {
    const { tipo, categoria, busca, pagina, limite } = listarAnunciosQuerySchema.parse(request.query);

    const { itens, total } = await anuncioService.listar({
        status: "ativo",
        apenasUsuariosAtivos: true,
        tipo,
        categoria,
        busca,
        limite,
        deslocamento: calcularDeslocamento(pagina, limite),
    });

    response.status(200).json({ anuncios: itens, paginacao: montarPaginacao(total, pagina, limite) });
}

// GET /api/anuncios/meus?tipo=&categoria=&status=&busca=&pagina=&limite=   (aba "Meus anúncios")
export async function listarMeusAnuncios(request: Request, response: Response) {
    const { id } = exigirUsuario(request);
    const { tipo, categoria, status, busca, pagina, limite } = listarMeusAnunciosQuerySchema.parse(request.query);

    const { itens, total } = await anuncioService.listar({
        usuarioId: id,
        tipo,
        categoria,
        status,
        busca,
        limite,
        deslocamento: calcularDeslocamento(pagina, limite),
    });

    response.status(200).json({ anuncios: itens, paginacao: montarPaginacao(total, pagina, limite) });
}

// GET /api/anuncios/:id   (público: detalhes de um anúncio)
export async function obterAnuncio(request: Request, response: Response) {
    const anuncio = await anuncioService.obter(lerId(request.params.id));
    response.status(200).json({ anuncio });
}

// PUT ou PATCH /api/anuncios/:id   (JSON ou multipart/form-data com novas imagens e/ou imagensRemover)
export async function atualizarAnuncio(request: Request, response: Response) {
    const { id: usuarioId } = exigirUsuario(request);
    const id = lerId(request.params.id);
    const dados = atualizarAnuncioSchema.parse(request.body ?? {});
    const arquivos = Array.isArray(request.files) ? request.files : [];

    const anuncio = await anuncioService.atualizar(usuarioId, id, dados, arquivos);
    response.status(200).json({ mensagem: "Anúncio atualizado com sucesso.", anuncio });
}

// PATCH /api/anuncios/:id/status   { status: "ativo" | "resolvido" }
export async function alterarStatusAnuncio(request: Request, response: Response) {
    const { id: usuarioId } = exigirUsuario(request);
    const id = lerId(request.params.id);
    const { status } = alterarStatusAnuncioSchema.parse(request.body);

    const anuncio = await anuncioService.alterarStatus(id, status, usuarioId);
    const mensagem = status === "resolvido" ? "Anúncio marcado como resolvido." : "Anúncio reativado com sucesso.";
    response.status(200).json({ mensagem, anuncio });
}

// DELETE /api/anuncios/:id
export async function excluirAnuncio(request: Request, response: Response) {
    const { id: usuarioId } = exigirUsuario(request);
    await anuncioService.excluir(lerId(request.params.id), usuarioId);
    response.status(200).json({ mensagem: "Anúncio excluído com sucesso." });
}
