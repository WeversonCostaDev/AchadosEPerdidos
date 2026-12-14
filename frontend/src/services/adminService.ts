
import type { TipoRelato } from "./reportService";

export type StatusRelato = "aberto" | "em_andamento" | "resolvido";

export interface IRelato {
    id: number;
    tipo: TipoRelato;
    titulo: string;
    descricao: string;
    pagina: string | null;
    status: StatusRelato;
    resposta: string | null;
    resolvidoEm: string | null;
    criadoEm: string;
    atualizadoEm: string;
    anexos: string[];
    autor: {
        id: number;
        nomeUsuario: string;
        email: string;
    } | null;
}

export interface IPaginacao {
    pagina: number;
    limite: number;
    total: number;
    totalPaginas: number;
}

export interface IListarRelatosResponse {
    relatos: IRelato[];
    paginacao: IPaginacao;
}

// Listar relatos (administrador)
export async function getReports(
    pagina = 1,
    limite = 10,
    filtros?: {
        status?: StatusRelato;
        tipo?: TipoRelato;
    }
): Promise<IListarRelatosResponse> {

    const token = sessionStorage.getItem("token");

    const params = new URLSearchParams({
        pagina: String(pagina),
        limite: String(limite)
    });

    if (filtros?.status) {
        params.append("status", filtros.status);
    }

    if (filtros?.tipo) {
        params.append("tipo", filtros.tipo);
    }

    const response = await fetch(`/api/admin/relatos?${params.toString()}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao buscar relatos.");
    }

    return result;
}

// Buscar um relato específico (administrador)
export async function getReportById(id: number): Promise<IRelato> {

    const token = sessionStorage.getItem("token");

    const response = await fetch(`/api/admin/relatos/${id}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao buscar relato.");
    }

    return result.relato;
}

// Atualizar relato (administrador)
export async function updateReport(
    id: number,
    data: {
        status: StatusRelato;
        resposta?: string;
    }
): Promise<IRelato> {

    const token = sessionStorage.getItem("token");

    const response = await fetch(`/api/admin/relatos/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao atualizar relato.");
    }

    return result.relato;
}
