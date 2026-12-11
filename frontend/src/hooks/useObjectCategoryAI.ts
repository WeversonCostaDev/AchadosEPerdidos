
import { useRef, useState } from "react";
import { pipeline } from "@huggingface/transformers";

export interface IResultadoCategoria {
    categoria: string;
    confianca: number;
}

interface IResultadoModelo {
    label: string;
    score: number;
}

type ClassificadorCategorias = (
    imagem: string,
    categorias: string[]
) => Promise<IResultadoModelo[]>;

const MODELO_CATEGORIAS = "Xenova/clip-vit-base-patch32";

// Descrições em inglês para melhorar a comparação visual com o CLIP.
const OPCOES_CATEGORIAS = [
    "an identity document, such as an ID card or passport",
    "an electronic device, such as a smartphone, laptop or tablet",
    "an accessory, such as a watch, wallet, backpack or glasses",
    "clothing or footwear, such as a shirt, pants or shoes",
    "a key or keychain",
    "another everyday object",
];

const MAPA_CATEGORIAS: Record<string, string> = {
    [OPCOES_CATEGORIAS[0]]: "documentos",
    [OPCOES_CATEGORIAS[1]]: "eletronicos",
    [OPCOES_CATEGORIAS[2]]: "acessorios",
    [OPCOES_CATEGORIAS[3]]: "roupas",
    [OPCOES_CATEGORIAS[4]]: "chaves",
    [OPCOES_CATEGORIAS[5]]: "outros",
};

export function useObjectCategoryAI() {
    const [carregandoCategoria, setCarregandoCategoria] = useState(false);
    const [erroCategoria, setErroCategoria] = useState<string | null>(null);

    const classificadorRef = useRef<ClassificadorCategorias | null>(null);

    async function analisarCategoria(
        imagemUrl: string
    ): Promise<IResultadoCategoria | null> {
        setErroCategoria(null);
        setCarregandoCategoria(true);

        try {
            if (!classificadorRef.current) {
                const criarPipeline = pipeline as unknown as (
                    tarefa: "zero-shot-image-classification",
                    modelo: string
                ) => Promise<ClassificadorCategorias>;

                classificadorRef.current = await criarPipeline(
                    "zero-shot-image-classification",
                    MODELO_CATEGORIAS
                );
            }

            const resultados = await classificadorRef.current(
                imagemUrl,
                OPCOES_CATEGORIAS
            );

            const melhorResultado = resultados[0];

            if (!melhorResultado) {
                throw new Error("Nenhuma categoria foi identificada.");
            }

            return {
                categoria: MAPA_CATEGORIAS[melhorResultado.label] ?? "outros",
                confianca: melhorResultado.score,
            };
        } catch (e) {
            console.error("Erro ao classificar categoria:", e);
            setErroCategoria(
                "Não foi possível sugerir uma categoria. Tente novamente."
            );
            return null;
        } finally {
            setCarregandoCategoria(false);
        }
    }

    return {
        analisarCategoria,
        carregandoCategoria,
        erroCategoria,
    };
}
