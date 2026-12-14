import { z } from "zod";
import { paginacaoShape, vazioComoAusente } from "./paginacao.schema.js";

export const tipoAnuncioSchema = z.enum(["perdido", "encontrado"], "Tipo inválido. Use perdido ou encontrado.");

export const categoriaAnuncioSchema = z.enum(
    ["documentos", "eletronicos", "acessorios", "roupas", "chaves", "outros"],
    "Categoria inválida. Use documentos, eletronicos, acessorios, roupas, chaves ou outros.",
);

function dataExiste(texto: string): boolean {
    const data = new Date(`${texto}T00:00:00Z`);
    return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === texto;
}

// Hoje (em UTC) + 1 dia. A folga evita recusar uma data válida por causa do fuso horário
// (o <input type="date"> do front usa a data em UTC como limite).
function dataLimite(): string {
    return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// Corpo do anúncio (vem como multipart/form-data, então todos os valores chegam como texto)
export const criarAnuncioSchema = z.object({
    tipo: tipoAnuncioSchema,
    titulo: z
        .string("Nome do objeto é obrigatório.")
        .trim()
        .min(2, "O nome do objeto deve ter no mínimo 2 caracteres.")
        .max(100, "O nome do objeto deve ter no máximo 100 caracteres."),
    categoria: categoriaAnuncioSchema,
    descricao: z
        .string("Descrição é obrigatória.")
        .trim()
        .min(5, "A descrição deve ter no mínimo 5 caracteres.")
        .max(1000, "A descrição deve ter no máximo 1000 caracteres."),
    local: z
        .string("Local é obrigatório.")
        .trim()
        .min(2, "O local deve ter no mínimo 2 caracteres.")
        .max(150, "O local deve ter no máximo 150 caracteres."),
    data: z
        .string("Data é obrigatória.")
        .trim()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida. Use o formato AAAA-MM-DD.")
        .refine(dataExiste, "Data inválida.")
        .refine((texto) => texto >= "2000-01-01", "Data inválida.")
        .refine((texto) => texto <= dataLimite(), "A data não pode estar no futuro."),
}, "Envie os dados do anúncio.");

export type CriarAnuncioInput = z.infer<typeof criarAnuncioSchema>;

export const listarAnunciosQuerySchema = z.object({
    tipo: vazioComoAusente(tipoAnuncioSchema.optional()),
    categoria: vazioComoAusente(categoriaAnuncioSchema.optional()),
    busca: vazioComoAusente(z.string().trim().max(50, "A busca deve ter no máximo 50 caracteres.").optional()),
    ...paginacaoShape,
});