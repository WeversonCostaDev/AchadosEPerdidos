export interface Paginacao {
    pagina: number;
    limite: number;
    total: number;
    totalPaginas: number;
}

export function calcularDeslocamento(pagina: number, limite: number): number {
    return (pagina - 1) * limite;
}

export function montarPaginacao(total: number, pagina: number, limite: number): Paginacao {
    return {
        pagina,
        limite,
        total,
        totalPaginas: Math.max(1, Math.ceil(total / limite)),
    };
}
