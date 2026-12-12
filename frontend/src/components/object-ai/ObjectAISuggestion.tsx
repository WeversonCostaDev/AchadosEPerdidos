
import { useEffect, useRef, useState } from "react";
import { useObjectAI, type ISugestaoIA } from "./useObjectAI";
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

    const [sugestao, setSugestao] = useState<ISugestaoIA | null>(null);

    const analisarImagemRef = useRef(analisarImagem);
    analisarImagemRef.current = analisarImagem;

    useEffect(() => {
        if (!imagem) {
            setSugestao(null);
            return;
        }

        const url = URL.createObjectURL(imagem);
        let cancelado = false;

        setSugestao(null);

        async function analisar() {
            try {
                const resultado = await analisarImagemRef.current(url);

                if (!cancelado) {
                    setSugestao(resultado);
                }
            } finally {
                URL.revokeObjectURL(url);
            }
        }

        void analisar();

        return () => {
            cancelado = true;
            URL.revokeObjectURL(url);
        };
    }, [imagem]);

    if (!imagem) return null;

    const categoriaSugerida = sugestao?.categoriaSugerida ?? null;

    return (
        <div className="object-ai">

            {carregando && (
                <p className="object-ai_status">
                    Analisando imagem...
                </p>
            )}

            {erro && (
                <p className="object-ai_erro">
                    {erro}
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

                    <p>
                        <strong>Categoria sugerida:</strong>{" "}
                        {nomesCategorias[categoriaSugerida ?? "outros"]}

                        <span className="object-ai_confianca">
                            ({Math.round(sugestao.confiancaCategoria * 100)}% de compatibilidade)
                        </span>
                    </p>

                    {aoAceitarSugestao && (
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
