import type { Request, Response } from "express";
import { criarAnuncioSchema, listarAnunciosQuerySchema } from "../schemas/anuncio.schema.js";
import * as anuncioService from "../services/anuncio.service.js";
import { calcularDeslocamento, montarPaginacao } from "../utils/paginacao.js";
import { exigirUsuario } from "../utils/requisicao.js";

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
        tipo,
        categoria,
        busca,
        limite,
        deslocamento: calcularDeslocamento(pagina, limite),
    });

    response.status(200).json({ anuncios: itens, paginacao: montarPaginacao(total, pagina, limite) });
}