
import type { IServiceResponse } from "../types/service";

export type TipoRelato = "bug" | "dificuldade" | "sugestao" | "outro";

export type StatusRelato = "aberto" | "em_andamento" | "resolvido";

export interface IRelatoUsuario {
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
}

export interface IPaginacaoRelatos {
    pagina: number;
    limite: number;
    total: number;
    totalPaginas: number;
}

export interface IReport {
    tipo: TipoRelato;
    titulo: string;
    descricao: string;
    pagina?: string;
    anexos?: File[];
}

// Enviar relato (usuário comum)
export async function sendReport(
    data: IReport
): Promise<IServiceResponse<null>> {

    const token = sessionStorage.getItem("token");

    const formData = new FormData();

    formData.append("tipo", data.tipo);
    formData.append("titulo", data.titulo);
    formData.append("descricao", data.descricao);

    if (data.pagina) {
        formData.append("pagina", data.pagina);
    }

    data.anexos?.forEach((arquivo) => {
        formData.append("anexos", arquivo);
    });

    const response = await fetch("/api/relatos", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`
        },
        body: formData
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao enviar relato.");
    }

    return {
        message: result.mensagem,
        data: null
    };
}

export async function getMyReports(
    pagina = 1,
    limite = 10
): Promise<{
    relatos: IRelatoUsuario[];
    paginacao: IPaginacaoRelatos;
}> {
    const token = sessionStorage.getItem("token");

    const response = await fetch(
        `/api/relatos?pagina=${pagina}&limite=${limite}`,
        {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao buscar seus relatos.");
    }

    return {
        relatos: result.relatos,
        paginacao: result.paginacao
    };
}