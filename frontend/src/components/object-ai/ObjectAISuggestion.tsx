import { useState, type ChangeEvent } from "react";
import { useObjectAI, type ISugestaoIA } from "./useObjectAI";
import "./ObjectAISuggestion.css";

interface ObjectAISuggestionProps {
    // Função chamada quando o usuário aceita a sugestão (ex.: pra preencher o formulário)
    aoAceitarSugestao?: (sugestao: ISugestaoIA) => void;
}

export function ObjectAISuggestion({ aoAceitarSugestao }: ObjectAISuggestionProps) {
    const { analisarImagem, carregando, erro } = useObjectAI();

    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [sugestao, setSugestao] = useState<ISugestaoIA | null>(null);

    async function handleArquivoSelecionado(evento: ChangeEvent<HTMLInputElement>) {
        const arquivo = evento.target.files?.[0];
        if (!arquivo) return;

        // Cria uma URL temporária só para mostrar a prévia da imagem na tela
        const url = URL.createObjectURL(arquivo);
        setPreviewUrl(url);
        setSugestao(null);

        const resultado = await analisarImagem(url);
        if (resultado) {
            setSugestao(resultado);
        }
    }

    return (
        <div className="object-ai">
            <label className="object-ai_upload">
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleArquivoSelecionado}
                    hidden
                />
                Enviar foto do objeto
            </label>

            {previewUrl && (
                <img className="object-ai_preview" src={previewUrl} alt="Pré-visualização do objeto" />
            )}

            {carregando && <p className="object-ai_status">Analisando imagem…</p>}

            {erro && <p className="object-ai_erro">{erro}</p>}

            {sugestao && !carregando && (
                <div className="object-ai_resultado">
                    <p>
                        <strong>Categoria sugerida:</strong> {sugestao.categoria}{" "}
                        <span className="object-ai_confianca">
                            ({Math.round(sugestao.confianca * 100)}% de confiança)
                        </span>
                    </p>
                    <p>
                        <strong>Descrição sugerida:</strong> {sugestao.descricao}
                    </p>

                    {aoAceitarSugestao && (
                        <button
                            type="button"
                            className="object-ai_aceitar"
                            onClick={() => aoAceitarSugestao(sugestao)}
                        >
                            Usar esta sugestão
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
