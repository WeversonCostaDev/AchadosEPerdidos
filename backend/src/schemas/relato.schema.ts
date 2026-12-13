import { z } from "zod";
import { paginacaoShape, vazioComoAusente } from "./paginacao.schema.js";

export const tipoRelatoSchema = z.enum(
    ["bug", "dificuldade", "sugestao", "outro"],
    "Tipo inválido. Use bug, dificuldade, sugestao ou outro.",
);

export const statusRelatoSchema = z.enum(
    ["aberto", "em_andamento", "resolvido"],
    "Status inválido. Use aberto, em_andamento ou resolvido.",
);

// Corpo do relato (vem como multipart/form-data, então todos os valores chegam como texto)
export const criarRelatoSchema = z.object({
    tipo: tipoRelatoSchema,
    titulo: z
        .string("Título é obrigatório.")
        .trim()
        .min(3, "O título deve ter no mínimo 3 caracteres.")
        .max(100, "O título deve ter no máximo 100 caracteres."),
    descricao: z
        .string("Descrição é obrigatória.")
        .trim()
        .min(10, "A descrição deve ter no mínimo 10 caracteres.")
        .max(2000, "A descrição deve ter no máximo 2000 caracteres."),
    // opcional: "" é tratado como não informado
    pagina: z
        .string("Página inválida.")
        .trim()
        .max(100, "A página deve ter no máximo 100 caracteres.")
        .optional()
        .transform((valor) => (valor === "" ? undefined : valor)),
}, "Envie os dados do relato.");

export type CriarRelatoInput = z.infer<typeof criarRelatoSchema>;

export const listarRelatosQuerySchema = z.object({
    status: vazioComoAusente(statusRelatoSchema.optional()),
    tipo: vazioComoAusente(tipoRelatoSchema.optional()),
    ...paginacaoShape,
});

export const atualizarRelatoSchema = z.object({
    status: statusRelatoSchema,
    resposta: z.string().trim().max(1000, "A resposta deve ter no máximo 1000 caracteres.").optional(),
}, "Envie os dados do relato em formato JSON.");

export type AtualizarRelatoInput = z.infer<typeof atualizarRelatoSchema>;
