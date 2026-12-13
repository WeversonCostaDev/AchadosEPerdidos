import { z } from "zod";
import { paginacaoShape, vazioComoAusente } from "./paginacao.schema.js";

const statusUsuario = z.enum(["ativo", "bloqueado"], "Status inválido. Use ativo ou bloqueado.");

export const listarUsuariosQuerySchema = z.object({
    busca: z.string().trim().max(50, "A busca deve ter no máximo 50 caracteres.").optional(),
    status: vazioComoAusente(statusUsuario.optional()),
    perfil: vazioComoAusente(z.enum(["comum", "admin"], "Perfil inválido. Use comum ou admin.").optional()),
    ...paginacaoShape,
});

export const alterarStatusUsuarioSchema = z.object({
    status: statusUsuario,
}, "Envie o novo status em formato JSON.");
