import { useRef, useState } from "react";
import {
    pipeline,
    type ImageClassificationPipeline,
    type ImageToTextPipeline,
} from "@huggingface/transformers";

const HF_TOKEN = import.meta.env.VITE_HF_TOKEN;
const fetchOriginal = window.fetch;

window.fetch = (url: RequestInfo | URL, options: RequestInit = {}) => {
    const urlString = typeof url === "string" ? url : url.toString();

    if (HF_TOKEN && urlString.includes("huggingface.co")) {
        const headers = new Headers(options.headers ?? {});
        headers.set("Authorization", `Bearer ${HF_TOKEN}`);
        return fetchOriginal(url, { ...options, headers });
    }

    return fetchOriginal(url, options);
};

export interface ISugestaoIA {
    categoria: string;
    confianca: number;
    descricao: string;
}

const MODELO_CLASSIFICACAO = "Xenova/vit-base-patch16-224";
const MODELO_DESCRICAO = "Xenova/vit-gpt2-image-captioning";

export function useObjectAI() {
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);
    const classificadorRef = useRef<ImageClassificationPipeline | null>(null);
    const legendadorRef = useRef<ImageToTextPipeline | null>(null);

    async function analisarImagem(imagemUrl: string): Promise<ISugestaoIA | null> {
        setErro(null);
        setCarregando(true);

        try {
            if (!classificadorRef.current) {
                classificadorRef.current = await pipeline(
                    "image-classification",
                    MODELO_CLASSIFICACAO
                );
            }
            if (!legendadorRef.current) {
                legendadorRef.current = await pipeline(
                    "image-to-text",
                    MODELO_DESCRICAO
                );
            }

            const [resultadoClassificacao, resultadoDescricao] = await Promise.all([
                classificadorRef.current(imagemUrl),
                legendadorRef.current(imagemUrl),
            ]);

            // O ViT devolve uma lista ordenada por confiança; pegamos a primeira (a mais provável)
            const classificacaoLista = Array.isArray(resultadoClassificacao)
                ? resultadoClassificacao
                : [resultadoClassificacao];
            const melhorClassificacao = classificacaoLista[0] as {
                label: string;
                score: number;
            };

            const descricaoLista = Array.isArray(resultadoDescricao)
                ? resultadoDescricao
                : [resultadoDescricao];
            const melhorDescricao = descricaoLista[0] as {
                generated_text: string;
            };

            return {
                categoria: melhorClassificacao.label,
                confianca: melhorClassificacao.score,
                descricao: melhorDescricao.generated_text,
            };
        } catch (e) {
            console.error("Erro ao analisar imagem com IA:", e);
            setErro("Não foi possível analisar a imagem agora. Tente novamente.");
            return null;
        } finally {
            setCarregando(false);
        }
    }

    return { analisarImagem, carregando, erro };
}
