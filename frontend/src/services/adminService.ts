
import type { TipoRelato } from "./reportService";
import type {
    TipoAnuncio,
    StatusAnuncio
} from "./announcementService";

import type {
    UsuarioPublico,
    PerfilUsuario,
    StatusUsuario
} from "../types/user";

import type { IAnuncio } from "../components/announcementFeed/annoucementCard/AnnouncementCard";

// ==============================
// TIPOS DE PAGINAÇÃO
// ==============================

export interface IPaginacao {
    pagina: number;
    limite: number;
    total: number;
    totalPaginas: number;
}

// ==============================
// TIPOS DE USUÁRIOS
// ==============================

export interface IListarUsuariosResponse {
    usuarios: UsuarioPublico[];
    paginacao: IPaginacao;
}

export interface IFiltrosUsuarios {
    busca?: string;
    status?: StatusUsuario;
    perfil?: PerfilUsuario;
}

// ==============================
// TIPOS DE RELATOS
// ==============================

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

export interface IListarRelatosResponse {
    relatos: IRelato[];
    paginacao: IPaginacao;
}

// ==============================
// TIPOS DE ANÚNCIOS
// ==============================

export interface IFiltrosAnuncios {
    busca?: string;
    tipo?: TipoAnuncio;
    status?: StatusAnuncio;
}

export interface IListarAnunciosResponse {
    anuncios: IAnuncio[];
    paginacao: IPaginacao;
}

// ==============================
// USUÁRIOS
// ==============================

// Listar usuários (administrador)
export async function getUsers(
    pagina = 1,
    limite = 10,
    filtros?: IFiltrosUsuarios
): Promise<IListarUsuariosResponse> {

    const token = sessionStorage.getItem("token");

    const params = new URLSearchParams({
        pagina: String(pagina),
        limite: String(limite)
    });

    if (filtros?.busca) {
        params.append("busca", filtros.busca);
    }

    if (filtros?.status) {
        params.append("status", filtros.status);
    }

    if (filtros?.perfil) {
        params.append("perfil", filtros.perfil);
    }

    const response = await fetch(`/api/admin/usuarios?${params.toString()}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao buscar usuários.");
    }

    return result;
}

// Buscar um usuário específico (administrador)
export async function getUserById(id: number): Promise<UsuarioPublico> {

    const token = sessionStorage.getItem("token");

    const response = await fetch(`/api/admin/usuarios/${id}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao buscar usuário.");
    }

    return result.usuario;
}

// Alterar status do usuário (administrador)
export async function updateUserStatus(
    id: number,
    status: StatusUsuario
): Promise<UsuarioPublico> {

    const token = sessionStorage.getItem("token");

    const response = await fetch(`/api/admin/usuarios/${id}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status })
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao alterar status do usuário.");
    }

    return result.usuario;
}

// Excluir usuário (administrador)
export async function deleteUser(id: number): Promise<void> {

    const token = sessionStorage.getItem("token");

    const response = await fetch(`/api/admin/usuarios/${id}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao excluir usuário.");
    }
}

// ==============================
// RELATOS
// ==============================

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

// ==============================
// ANÚNCIOS
// ==============================

// Listar anúncios (administrador)
export async function getAnnouncements(
    pagina = 1,
    limite = 10,
    filtros?: IFiltrosAnuncios
): Promise<IListarAnunciosResponse> {

    const token = sessionStorage.getItem("token");

    const params = new URLSearchParams({
        pagina: String(pagina),
        limite: String(limite)
    });

    if (filtros?.busca) {
        params.append("busca", filtros.busca);
    }

    if (filtros?.tipo) {
        params.append("tipo", filtros.tipo);
    }

    if (filtros?.status) {
        params.append("status", filtros.status);
    }

    const response = await fetch(`/api/admin/anuncios?${params.toString()}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao buscar anúncios.");
    }

    return result;
}

// Buscar um anúncio específico (administrador)
export async function getAnnouncementById(id: number): Promise<IAnuncio> {

    const token = sessionStorage.getItem("token");

    const response = await fetch(`/api/admin/anuncios/${id}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao buscar anúncio.");
    }

    return result.anuncio;
}
