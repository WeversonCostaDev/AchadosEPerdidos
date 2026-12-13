import { z } from "zod";

// Na query string, "?status=" chega como texto vazio. Para filtros e paginação isso deve
// significar "não informado" (ex.: um select "Todos" que envia ""), e não erro de validação.
export function vazioComoAusente<T extends z.ZodType>(schema: T) {
    return z.preprocess((valor) => (valor === "" ? undefined : valor), schema);
}

// Parâmetros de paginação lidos da query string (?pagina=2&limite=10).
export const paginacaoShape = {
    pagina: vazioComoAusente(
        z.coerce
            .number("Página inválida.")
            .int("Página inválida.")
            .min(1, "Página inválida.")
            .default(1),
    ),
    limite: vazioComoAusente(
        z.coerce
            .number("Limite inválido.")
            .int("Limite inválido.")
            .min(1, "Limite inválido.")
            .max(50, "O limite máximo é 50.")
            .default(10),
    ),
};

export const paginacaoQuerySchema = z.object({
    ...paginacaoShape,
});
