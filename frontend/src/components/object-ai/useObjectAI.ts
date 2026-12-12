
import { useRef, useState } from "react";
import {
    pipeline,
    type ImageClassificationPipeline,
    type ImageToTextPipeline,
} from "@huggingface/transformers";

// Configuração dos modelos
const MODELO_CLASSIFICACAO = "Xenova/vit-base-patch16-224";
const MODELO_DESCRICAO = "Xenova/vit-gpt2-image-captioning";
const MODELO_CATEGORIAS = "Xenova/clip-vit-base-patch32";

// Categorias utilizadas pelo modelo CLIP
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

// Tipos dos resultados
export interface ISugestaoIA {
    categoria: string;
    confianca: number;
    descricao: string;
    categoriaSugerida: string;
    confiancaCategoria: number;
}

interface IResultadoModelo {
    label: string;
    score: number;
}

interface IResultadoDescricao {
    generated_text: string;
}

type ClassificadorCategorias = (
    imagem: string,
    categorias: string[]
) => Promise<IResultadoModelo[]>;

// Normaliza o resultado do classificador
function obterPrimeiraClassificacao(
    resultado: IResultadoModelo[] | IResultadoModelo
): IResultadoModelo | undefined {
    return Array.isArray(resultado) ? resultado[0] : resultado;
}

// Configuração do token do Hugging Face
const HF_TOKEN = import.meta.env.VITE_HF_TOKEN;
const fetchOriginal = window.fetch;

window.fetch = (url: RequestInfo | URL, options: RequestInit = {}) => {
    const urlString = typeof url === "string" ? url : url.toString();

    if (HF_TOKEN && urlString.includes("huggingface.co")) {
        const headers = new Headers(options.headers);
        headers.set("Authorization", `Bearer ${HF_TOKEN}`);

        return fetchOriginal(url, { ...options, headers });
    }

    return fetchOriginal(url, options);
};

export function useObjectAI() {
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    // Referências dos modelos carregados
    const classificadorRef = useRef<ImageClassificationPipeline | null>(null);
    const legendadorRef = useRef<ImageToTextPipeline | null>(null);
    const categoriasRef = useRef<ClassificadorCategorias | null>(null);

    async function carregarModelos() {
        const [classificador, legendador, categorias] = await Promise.all([
            classificadorRef.current ??
                pipeline("image-classification", MODELO_CLASSIFICACAO),

            legendadorRef.current ??
                pipeline("image-to-text", MODELO_DESCRICAO),

            categoriasRef.current ??
                (pipeline as unknown as (
                    tarefa: "zero-shot-image-classification",
                    modelo: string
                ) => Promise<ClassificadorCategorias>)(
                    "zero-shot-image-classification",
                    MODELO_CATEGORIAS
                ),
        ]);

        classificadorRef.current = classificador as ImageClassificationPipeline;
        legendadorRef.current = legendador as ImageToTextPipeline;
        categoriasRef.current = categorias as ClassificadorCategorias;

        return { classificador, legendador, categorias };
    }

    async function analisarImagem(
        imagemUrl: string
    ): Promise<ISugestaoIA | null> {
        setErro(null);
        setCarregando(true);

        try {
            const modelos = await carregarModelos();

            const [classificacoes, descricoes, categorias] = await Promise.all([
                modelos.classificador(imagemUrl),
                modelos.legendador(imagemUrl),
                modelos.categorias(imagemUrl, OPCOES_CATEGORIAS),
            ]);

            const classificacao = obterPrimeiraClassificacao(
                classificacoes as unknown as
                    | IResultadoModelo[]
                    | IResultadoModelo
            );

            const descricao = Array.isArray(descricoes)
                ? descricoes[0]
                : descricoes;

            const categoria = categorias[0];

            if (!classificacao || !descricao || !categoria) {
                throw new Error("Nenhum resultado foi encontrado.");
            }

            return {
                categoria: classificacao.label,
                confianca: classificacao.score,
                descricao: (descricao as IResultadoDescricao).generated_text,
                categoriaSugerida: MAPA_CATEGORIAS[categoria.label] ?? "outros",
                confiancaCategoria: categoria.score,
            };

        } catch (e) {
            console.error("Erro ao analisar imagem com IA:", e);

            setErro("Não foi possível analisar a imagem agora. Tente novamente.");

            return null;

        } finally {
            setCarregando(false);
        }
    }

    return {
        analisarImagem,
        carregando,
        erro,
    };
}
