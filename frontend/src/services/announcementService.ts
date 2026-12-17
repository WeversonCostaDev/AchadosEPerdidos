
import type { IServiceResponse } from "../types/service";
import type { IAnuncio } from "../components/announcementFeed/annoucementCard/AnnouncementCard";

export type TipoAnuncio = "perdido" | "encontrado";
export type StatusAnuncio = "ativo" | "resolvido";

export interface IAnuncioAtualizacao {
    titulo: string;
    categoria: string;
    descricao: string;
    tipo: TipoAnuncio;
    local: string;
    data: string;
    imagens: File[];
    imagensRemover: string[];
}

export interface IAnuncioCriacao {
    titulo: string;
    categoria: string;
    descricao: string;
    tipo: TipoAnuncio;
    local: string;
    data: string;
    imagens: File[];
}

export interface IFiltrosMeusAnuncios {
    tipo?: TipoAnuncio;
    categoria?: string;
    status?: StatusAnuncio;
    busca?: string;
}

export interface IPaginacaoAnuncios {
    pagina: number;
    limite: number;
    total: number;
    totalPaginas: number;
}

export interface IListarAnunciosResponse {
    anuncios: IAnuncio[];
    paginacao: IPaginacaoAnuncios;
}

export async function getAnnouncements(
    pagina = 1,
    limite = 10,
    filtros?: {
        tipo?: TipoAnuncio;
        categoria?: string;
        busca?: string;
    }
): Promise<IListarAnunciosResponse> {
    const parametros = new URLSearchParams({
        pagina: String(pagina),
        limite: String(limite),
    });

    if (filtros?.tipo) parametros.append("tipo", filtros.tipo);
    if (filtros?.categoria) parametros.append("categoria", filtros.categoria);
    if (filtros?.busca) parametros.append("busca", filtros.busca);

    const response = await fetch(`/api/anuncios?${parametros.toString()}`);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao buscar anúncios.");
    }

    return result;
}

export async function getMyAnnouncements(
    pagina = 1,
    limite = 10,
    filtros?: IFiltrosMeusAnuncios
): Promise<IListarAnunciosResponse> {
    const token = sessionStorage.getItem("token");

    if (!token) {
        throw new Error("Você precisa estar autenticado.");
    }

    const parametros = new URLSearchParams({
        pagina: String(pagina),
        limite: String(limite),
    });

    if (filtros?.tipo) {
        parametros.append("tipo", filtros.tipo);
    }

    if (filtros?.categoria) {
        parametros.append("categoria", filtros.categoria);
    }

    if (filtros?.status) {
        parametros.append("status", filtros.status);
    }

    if (filtros?.busca) {
        parametros.append("busca", filtros.busca);
    }

    const response = await fetch(
        `/api/anuncios/meus?${parametros.toString()}`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao buscar seus anúncios.");
    }

    return result;
}

export async function createAnnouncement(
    anuncio: IAnuncioCriacao
): Promise<IServiceResponse<null>> {
    const token = sessionStorage.getItem("token");

    if (!token) {
        throw new Error("Você precisa estar autenticado para publicar um anúncio.");
    }

    const formData = new FormData();

    formData.append("titulo", anuncio.titulo);
    formData.append("categoria", anuncio.categoria);
    formData.append("descricao", anuncio.descricao);
    formData.append("tipo", anuncio.tipo);
    formData.append("local", anuncio.local);
    formData.append("data", anuncio.data);

    anuncio.imagens.forEach((imagem) => {
        formData.append("imagens", imagem);
    });

    const response = await fetch("/api/anuncios", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao publicar anúncio.");
    }

    return {
        message: result.mensagem,
        data: null,
    };
}

export async function deleteAnnouncement(
    id: number
): Promise<IServiceResponse<null>> {
    const token = sessionStorage.getItem("token");

    if (!token) {
        throw new Error("Você precisa estar autenticado.");
    }

    const response = await fetch(`/api/anuncios/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao excluir anúncio.");
    }

    return {
        message: result.mensagem,
        data: null,
    };
}

export async function updateAnnouncement(
    id: number,
    anuncio: IAnuncioAtualizacao
): Promise<IServiceResponse<null>> {
    const token = sessionStorage.getItem("token");

    if (!token) {
        throw new Error("Você precisa estar autenticado para editar um anúncio.");
    }

    const formData = new FormData();

    formData.append("titulo", anuncio.titulo);
    formData.append("categoria", anuncio.categoria);
    formData.append("descricao", anuncio.descricao);
    formData.append("tipo", anuncio.tipo);
    formData.append("local", anuncio.local);
    formData.append("data", anuncio.data);

    anuncio.imagens.forEach((imagem) => {
        formData.append("imagens", imagem);
    });

    formData.append(
        "imagensRemover",
        JSON.stringify(anuncio.imagensRemover)
    );

    const response = await fetch(`/api/anuncios/${id}`, {
        method: "PUT",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao atualizar anúncio.");
    }

    return {
        message: result.mensagem,
        data: null,
    };
}