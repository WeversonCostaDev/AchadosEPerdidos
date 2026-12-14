export type TipoAnuncio = "perdido" | "encontrado";
export type CategoriaAnuncio = "documentos" | "eletronicos" | "acessorios" | "roupas" | "chaves" | "outros";
export type StatusAnuncio = "ativo" | "resolvido";

export interface Anuncio {
    id: number;
    tipo: TipoAnuncio;
    titulo: string;
    categoria: CategoriaAnuncio;
    descricao: string;
    local: string;
    // data da ocorrência no formato AAAA-MM-DD
    data: string;
    status: StatusAnuncio;
    criadoEm: Date;
    atualizadoEm: Date;
    // endereços das fotos (ex.: /api/uploads/anuncios/<arquivo>)
    imagens: string[];
    // só dados que podem ser públicos (o feed é visível a visitantes): sem e-mail nem telefone
    autor: { id: number; nomeExibicao: string; avatarUrl: string | null };
}