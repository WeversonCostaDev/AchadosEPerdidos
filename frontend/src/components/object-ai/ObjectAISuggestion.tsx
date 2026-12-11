
import { useEffect, useRef, useState } from "react";
import { useObjectAI, type ISugestaoIA } from "./useObjectAI";
import {
    useObjectCategoryAI,
    type IResultadoCategoria
} from "./useObjectCategoryAI";
import "./ObjectAISuggestion.css";

interface ObjectAISuggestionProps {
    imagem: File | null;
    aoAceitarSugestao?: (
        sugestao: ISugestaoIA,
        categoriaSugerida: string | null
    ) => void;
}

const nomesCategorias: Record<string, string> = {
    documentos: "Documentos",
    eletronicos: "Eletrônicos",
    acessorios: "Acessórios",
    roupas: "Roupas e calçados",
    chaves: "Chaves",
    outros: "Outros",
};

export function ObjectAISuggestion({
    imagem,
    aoAceitarSugestao
}: ObjectAISuggestionProps) {
    const {
        analisarImagem,
        carregando,
        erro
    } = useObjectAI();

    const {
        analisarCategoria,
        carregandoCategoria,
        erroCategoria
    } = useObjectCategoryAI();

    const [sugestao, setSugestao] = useState<ISugestaoIA | null>(null);

    const [resultadoCategoria, setResultadoCategoria] =
        useState<IResultadoCategoria | null>(null);

    const analisarImagemRef = useRef(analisarImagem);
    analisarImagemRef.current = analisarImagem;

    const analisarCategoriaRef = useRef(analisarCategoria);
    analisarCategoriaRef.current = analisarCategoria;

    useEffect(() => {
        if (!imagem) {
            setSugestao(null);
            setResultadoCategoria(null);
            return;
        }

        const url = URL.createObjectURL(imagem);
        let cancelado = false;

        setSugestao(null);
        setResultadoCategoria(null);

        async function analisar() {
            try {
                // Primeiro: identifica o objeto e gera a descrição.
                const resultado = await analisarImagemRef.current(url);

                if (cancelado) return;

                setSugestao(resultado);

                // Segundo: identifica a categoria do anúncio.
                const resultadoCategoria =
                    await analisarCategoriaRef.current(url);

                if (!cancelado) {
                    setResultadoCategoria(resultadoCategoria);
                }
            } finally {
                URL.revokeObjectURL(url);
            }
        }

        void analisar();

        return () => {
            cancelado = true;
        };
    }, [imagem]);

    if (!imagem) return null;

    const categoriaSugerida = resultadoCategoria?.categoria ?? null;

    return (
        <div className="object-ai">

            {carregando && (
                <p className="object-ai_status">
                    Analisando imagem...
                </p>
            )}

            {!carregando && carregandoCategoria && (
                <p className="object-ai_status">
                    Identificando categoria...
                </p>
            )}

            {erro && (
                <p className="object-ai_erro">
                    {erro}
                </p>
            )}

            {erroCategoria && (
                <p className="object-ai_erro">
                    {erroCategoria}
                </p>
            )}

            {sugestao && !carregando && (
                <div className="object-ai_resultado">

                    <p>
                        <strong>Objeto identificado:</strong>{" "}
                        {sugestao.categoria}

                        <span className="object-ai_confianca">
                            ({Math.round(sugestao.confianca * 100)}% de confiança)
                        </span>
                    </p>

                    <p>
                        <strong>Descrição sugerida:</strong>{" "}
                        {sugestao.descricao}
                    </p>

                    {resultadoCategoria && (
                        <p>
                            <strong>Categoria sugerida:</strong>{" "}
                            {nomesCategorias[resultadoCategoria.categoria]}
                            
                            <span className="object-ai_confianca">
                                ({Math.round(resultadoCategoria.confianca * 100)}% de compatibilidade)
                            </span>
                        </p>
                    )}

                    {aoAceitarSugestao && !carregandoCategoria && (
                        <button
                            type="button"
                            className="object-ai_aceitar"
                            onClick={() =>
                                aoAceitarSugestao(
                                    sugestao,
                                    categoriaSugerida
                                )
                            }
                        >
                            Usar esta sugestão
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
