import { z } from "zod";
import { paginacaoShape, vazioComoAusente } from "./paginacao.schema.js";

export const tipoAnuncioSchema = z.enum(["perdido", "encontrado"], "Tipo inválido. Use perdido ou encontrado.");

export const categoriaAnuncioSchema = z.enum(
    ["documentos", "eletronicos", "acessorios", "roupas", "chaves", "outros"],
    "Categoria inválida. Use documentos, eletronicos, acessorios, roupas, chaves ou outros.",
);

export const statusAnuncioSchema = z.enum(["ativo", "resolvido"], "Status inválido. Use ativo ou resolvido.");

function dataExiste(texto: string): boolean {
    const data = new Date(`${texto}T00:00:00Z`);
    return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === texto;
}

// Hoje (em UTC) + 1 dia. A folga evita recusar uma data válida por causa do fuso horário
// (o <input type="date"> do front usa a data em UTC como limite).
function dataLimite(): string {
    return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

const tituloAnuncioSchema = z
    .string("Nome do objeto é obrigatório.")
    .trim()
    .min(2, "O nome do objeto deve ter no mínimo 2 caracteres.")
    .max(100, "O nome do objeto deve ter no máximo 100 caracteres.");

const descricaoAnuncioSchema = z
    .string("Descrição é obrigatória.")
    .trim()
    .min(5, "A descrição deve ter no mínimo 5 caracteres.")
    .max(1000, "A descrição deve ter no máximo 1000 caracteres.");

const localAnuncioSchema = z
    .string("Local é obrigatório.")
    .trim()
    .min(2, "O local deve ter no mínimo 2 caracteres.")
    .max(150, "O local deve ter no máximo 150 caracteres.");

const dataOcorrenciaSchema = z
    .string("Data é obrigatória.")
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida. Use o formato AAAA-MM-DD.")
    .refine(dataExiste, "Data inválida.")
    .refine((texto) => texto >= "2000-01-01", "Data inválida.")
    .refine((texto) => texto <= dataLimite(), "A data não pode estar no futuro.");

// Corpo do anúncio (vem como multipart/form-data ou JSON)
export const criarAnuncioSchema = z.object({
    tipo: tipoAnuncioSchema,
    titulo: tituloAnuncioSchema,
    categoria: categoriaAnuncioSchema,
    descricao: descricaoAnuncioSchema,
    local: localAnuncioSchema,
    data: dataOcorrenciaSchema,
}, "Envie os dados do anúncio.");

export type CriarAnuncioInput = z.infer<typeof criarAnuncioSchema>;

// Em multipart/form-data, "imagensRemover" pode chegar como:
// - uma única string ("/api/uploads/anuncios/a.png")
// - um array JSON em texto ('["/api/uploads/anuncios/a.png"]')
// - um array de strings (múltiplos campos com o mesmo nome ou corpo JSON)
const imagensRemoverSchema = z.preprocess((valor) => {
    if (valor === undefined || valor === null || valor === "") {
        return undefined;
    }
    if (typeof valor === "string") {
        const texto = valor.trim();
        if (texto === "") {
            return undefined;
        }
        if (texto.startsWith("[")) {
            try {
                return JSON.parse(texto) as unknown;
            } catch {
                return valor; // força erro de validação abaixo
            }
        }
        return [texto];
    }
    return valor;
}, z.array(z.string("Endereço de imagem inválido.").trim().min(1, "Endereço de imagem inválido."), "Lista de imagens para remover inválida.").max(3, "Envie no máximo 3 imagens para remover.").optional());

// Atualização PARCIAL (aceita JSON ou multipart/form-data).
// Campos não enviados permanecem como estão.
export const atualizarAnuncioSchema = z.object({
    tipo: tipoAnuncioSchema.optional(),
    titulo: tituloAnuncioSchema.optional(),
    categoria: categoriaAnuncioSchema.optional(),
    descricao: descricaoAnuncioSchema.optional(),
    local: localAnuncioSchema.optional(),
    data: dataOcorrenciaSchema.optional(),
    status: statusAnuncioSchema.optional(),
    imagensRemover: imagensRemoverSchema,
}, "Envie os dados do anúncio.");

export type AtualizarAnuncioInput = z.infer<typeof atualizarAnuncioSchema>;

export const alterarStatusAnuncioSchema = z.object({
    status: statusAnuncioSchema,
}, "Envie o novo status em formato JSON.");

export type AlterarStatusAnuncioInput = z.infer<typeof alterarStatusAnuncioSchema>;

const buscaAnuncioSchema = vazioComoAusente(
    z.string().trim().max(50, "A busca deve ter no máximo 50 caracteres.").optional(),
);

export const listarAnunciosQuerySchema = z.object({
    tipo: vazioComoAusente(tipoAnuncioSchema.optional()),
    categoria: vazioComoAusente(categoriaAnuncioSchema.optional()),
    busca: buscaAnuncioSchema,
    ...paginacaoShape,
});

export const listarMeusAnunciosQuerySchema = z.object({
    tipo: vazioComoAusente(tipoAnuncioSchema.optional()),
    categoria: vazioComoAusente(categoriaAnuncioSchema.optional()),
    status: vazioComoAusente(statusAnuncioSchema.optional()),
    busca: buscaAnuncioSchema,
    ...paginacaoShape,
});

export const listarAnunciosAdminQuerySchema = z.object({
    tipo: vazioComoAusente(tipoAnuncioSchema.optional()),
    categoria: vazioComoAusente(categoriaAnuncioSchema.optional()),
    status: vazioComoAusente(statusAnuncioSchema.optional()),
    busca: buscaAnuncioSchema,
    usuarioId: vazioComoAusente(
        z.coerce.number("ID de usuário inválido.").int("ID de usuário inválido.").min(1, "ID de usuário inválido.").optional(),
    ),
    ...paginacaoShape,
});
