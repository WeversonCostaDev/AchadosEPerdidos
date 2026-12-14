
import type { IServiceResponse } from "../types/service";
import type { IAnuncio } from "../components/announcementFeed/annoucementCard/AnnouncementCard";

export type TipoAnuncio = "perdido" | "encontrado";

export interface IAnuncioCriacao {
    titulo: string;
    categoria: string;
    descricao: string;
    tipo: TipoAnuncio;
    local: string;
    data: string;
    imagens: File[];
}

export async function getAnnouncements(): Promise<IAnuncio[]> {
    const response = await fetch("/api/anuncios");

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao buscar anúncios.");
    }

    return result.anuncios;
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
