import type { Request, Response } from "express";
import { paginacaoQuerySchema } from "../schemas/paginacao.schema.js";
import { criarRelatoSchema } from "../schemas/relato.schema.js";
import * as relatoService from "../services/relato.service.js";
import { calcularDeslocamento, montarPaginacao } from "../utils/paginacao.js";
import { exigirUsuario } from "../utils/requisicao.js";

// POST /api/relatos   (multipart/form-data: tipo, titulo, descricao, pagina?, anexos[] até 3 imagens)
export async function criarRelato(request: Request, response: Response) {
    const { id } = exigirUsuario(request);
    const dados = criarRelatoSchema.parse(request.body);
    // Com upload.array(), request.files é uma lista (ou undefined se vier JSON, sem arquivos)
    const arquivos = Array.isArray(request.files) ? request.files : [];

    const relato = await relatoService.criar(id, dados, arquivos);
    response.status(201).json({ mensagem: "Relato enviado com sucesso.", relato });
}

// GET /api/relatos?pagina=1&limite=10   (relatos do próprio usuário logado)
export async function listarMeusRelatos(request: Request, response: Response) {
    const { id } = exigirUsuario(request);
    const { pagina, limite } = paginacaoQuerySchema.parse(request.query);

    const { itens, total } = await relatoService.listar({
        usuarioId: id,
        limite,
        deslocamento: calcularDeslocamento(pagina, limite),
    });

    response.status(200).json({ relatos: itens, paginacao: montarPaginacao(total, pagina, limite) });
}
