export type TipoRelato = "bug" | "dificuldade" | "sugestao" | "outro";
export type StatusRelato = "aberto" | "em_andamento" | "resolvido";

export interface Relato {
    id: number;
    tipo: TipoRelato;
    titulo: string;
    descricao: string;
    pagina: string | null;
    status: StatusRelato;
    resposta: string | null;
    resolvidoEm: Date | null;
    criadoEm: Date;
    atualizadoEm: Date;
    // endereços das imagens anexadas (ex.: /api/uploads/relatos/<arquivo>)
    anexos: string[];
    // null quando o autor já foi excluído do sistema
    autor: { id: number; nomeUsuario: string; email: string } | null;
}
