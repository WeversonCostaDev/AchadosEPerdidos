import type { Request, Response } from "express";
import {
    alterarStatusUsuarioSchema,
    listarUsuariosQuerySchema,
} from "../schemas/admin.schema.js";
import {
    alterarStatusAnuncioSchema,
    listarAnunciosAdminQuerySchema,
} from "../schemas/anuncio.schema.js";
import { atualizarRelatoSchema, listarRelatosQuerySchema } from "../schemas/relato.schema.js";
import * as adminService from "../services/admin.service.js";
import * as anuncioService from "../services/anuncio.service.js";
import * as relatoService from "../services/relato.service.js";
import { calcularDeslocamento, montarPaginacao } from "../utils/paginacao.js";
import { exigirUsuario, lerId } from "../utils/requisicao.js";

// GET /api/admin/status
export async function statusDoSistema(_request: Request, response: Response) {
    response.status(200).json(await adminService.statusDoSistema());
}

// GET /api/admin/usuarios?busca=&status=&perfil=&pagina=&limite=
export async function listarUsuarios(request: Request, response: Response) {
    const { busca, status, perfil, pagina, limite } = listarUsuariosQuerySchema.parse(request.query);

    const { usuarios, total } = await adminService.listarUsuarios({
        busca,
        status,
        perfil,
        limite,
        deslocamento: calcularDeslocamento(pagina, limite),
    });

    response.status(200).json({ usuarios, paginacao: montarPaginacao(total, pagina, limite) });
}

// GET /api/admin/usuarios/:id
export async function obterUsuario(request: Request, response: Response) {
    const usuario = await adminService.obterUsuario(lerId(request.params.id));
    response.status(200).json({ usuario });
}

// PATCH /api/admin/usuarios/:id/status   { status: "ativo" | "bloqueado" }
export async function alterarStatusUsuario(request: Request, response: Response) {
    const id = lerId(request.params.id);
    const { status } = alterarStatusUsuarioSchema.parse(request.body);
    const usuario = await adminService.alterarStatusUsuario(id, status);

    const acao = status === "bloqueado" ? "bloqueada" : "reativada";
    response.status(200).json({ mensagem: `Conta ${acao} com sucesso.`, usuario });
}

// DELETE /api/admin/usuarios/:id
export async function excluirUsuario(request: Request, response: Response) {
    await adminService.excluirUsuario(lerId(request.params.id));
    response.status(200).json({ mensagem: "Conta excluída com sucesso." });
}

// GET /api/admin/relatos?status=&tipo=&pagina=&limite=
export async function listarRelatos(request: Request, response: Response) {
    const { status, tipo, pagina, limite } = listarRelatosQuerySchema.parse(request.query);

    const { itens, total } = await relatoService.listar({
        status,
        tipo,
        limite,
        deslocamento: calcularDeslocamento(pagina, limite),
    });

    response.status(200).json({ relatos: itens, paginacao: montarPaginacao(total, pagina, limite) });
}

// GET /api/admin/relatos/:id
export async function obterRelato(request: Request, response: Response) {
    const relato = await relatoService.obter(lerId(request.params.id));
    response.status(200).json({ relato });
}

// PATCH /api/admin/relatos/:id   { status, resposta? }
export async function atualizarRelato(request: Request, response: Response) {
    const { id: adminId } = exigirUsuario(request);
    const id = lerId(request.params.id);
    const dados = atualizarRelatoSchema.parse(request.body);
    const relato = await relatoService.atualizar(adminId, id, dados);

    response.status(200).json({ mensagem: "Relato atualizado com sucesso.", relato });
}

// GET /api/admin/anuncios?tipo=&categoria=&status=&busca=&usuarioId=&pagina=&limite=
export async function listarAnuncios(request: Request, response: Response) {
    const { tipo, categoria, status, busca, usuarioId, pagina, limite } =
        listarAnunciosAdminQuerySchema.parse(request.query);

    const { itens, total } = await anuncioService.listar({
        tipo,
        categoria,
        status,
        busca,
        usuarioId,
        limite,
        deslocamento: calcularDeslocamento(pagina, limite),
    });

    response.status(200).json({ anuncios: itens, paginacao: montarPaginacao(total, pagina, limite) });
}

// GET /api/admin/anuncios/:id
export async function obterAnuncio(request: Request, response: Response) {
    const anuncio = await anuncioService.obter(lerId(request.params.id));
    response.status(200).json({ anuncio });
}

// PATCH /api/admin/anuncios/:id/status   { status: "ativo" | "resolvido" }
export async function alterarStatusAnuncio(request: Request, response: Response) {
    const id = lerId(request.params.id);
    const { status } = alterarStatusAnuncioSchema.parse(request.body);
    const anuncio = await anuncioService.alterarStatus(id, status);

    const mensagem = status === "resolvido" ? "Anúncio marcado como resolvido." : "Anúncio reativado com sucesso.";
    response.status(200).json({ mensagem, anuncio });
}

// DELETE /api/admin/anuncios/:id
export async function excluirAnuncio(request: Request, response: Response) {
    await anuncioService.excluir(lerId(request.params.id));
    response.status(200).json({ mensagem: "Anúncio excluído com sucesso." });
}
