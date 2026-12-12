import type { IServiceResponse } from "../types/service";

export type TipoAnuncio = "perdido" | "encontrado";

export interface IAnuncio {
    titulo: string;
    categoria: string;
    descricao: string;
    tipo: TipoAnuncio;
    local: string;
    data: string;
    imagens: File[];
}

export async function createAnnouncement(
    anuncio: IAnuncio
): Promise<IServiceResponse<null>> {
    const token = sessionStorage.getItem("token");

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