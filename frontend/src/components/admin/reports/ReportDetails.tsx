
import { useEffect, useState } from "react";
import { X, CalendarDays, User, Image } from "lucide-react";
import { toast } from "sonner";

import {
    getReportById,
    updateReport,
    type IRelato,
    type StatusRelato
} from "../../../services/adminService";

import "./ReportDetails.css";

interface ReportDetailsProps {
    relatoId: number;
    onClose: () => void;
    onUpdated: () => void;
}

const statusRelato = {
    aberto: "Aberto",
    em_andamento: "Em andamento",
    resolvido: "Resolvido"
};

const tiposRelato = {
    bug: "Bug ou erro no sistema",
    dificuldade: "Dificuldade de uso",
    sugestao: "Sugestão de melhoria",
    outro: "Outro"
};

function ReportDetails({
    relatoId,
    onClose,
    onUpdated
}: ReportDetailsProps) {
    const [relato, setRelato] = useState<IRelato | null>(null);
    const [status, setStatus] = useState<StatusRelato>("aberto");
    const [resposta, setResposta] = useState("");

    const [loading, setLoading] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");

    useEffect(() => {
        let ativo = true;

        async function carregarRelato() {
            try {
                setLoading(true);
                setErro("");

                const resultado = await getReportById(relatoId);

                if (!ativo) return;

                setRelato(resultado);
                setStatus(resultado.status);
                setResposta(resultado.resposta ?? "");

            } catch (error) {
                if (!ativo) return;

                setErro(
                    error instanceof Error
                        ? error.message
                        : "Erro ao carregar relato."
                );
            } finally {
                if (ativo) {
                    setLoading(false);
                }
            }
        }

        carregarRelato();

        return () => {
            ativo = false;
        };
    }, [relatoId]);

    async function handleSave() {
        try {
            setSalvando(true);

            await updateReport(relatoId, {
                status,
                resposta
            });

            toast.success("Relato atualizado com sucesso.");

            onUpdated();
            onClose();

        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Erro ao atualizar relato."
            );
        } finally {
            setSalvando(false);
        }
    }

    if (loading) {
        return (
            <div className="report-details-overlay">
                <div className="report-details-modal">
                    <p>Carregando relato...</p>
                </div>
            </div>
        );
    }

    if (erro || !relato) {
        return (
            <div className="report-details-overlay">
                <div className="report-details-modal">
                    <button
                        type="button"
                        className="report-details-close"
                        onClick={onClose}
                        aria-label="Fechar"
                    >
                        <X size={22} />
                    </button>

                    <p className="report-details-error">
                        {erro || "Relato não encontrado."}
                    </p>
                </div>
            </div>
        );
    }

    const dataFormatada = new Date(relato.criadoEm).toLocaleString(
        "pt-BR"
    );

    return (
        <div className="report-details-overlay">
            <section
                className="report-details-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="report-details-title"
            >
                <header className="report-details-header">
                    <div>
                        <h2 id="report-details-title">
                            Detalhes do relato
                        </h2>
                        <p>Visualize e atualize o relato enviado.</p>
                    </div>

                    <button
                        type="button"
                        className="report-details-close"
                        onClick={onClose}
                        aria-label="Fechar"
                    >
                        <X size={22} />
                    </button>
                </header>

                <div className="report-details-content">

                    <span className={`report-type report-type-${relato.tipo}`}>
                        {tiposRelato[relato.tipo]}
                    </span>

                    <h3>{relato.titulo}</h3>

                    <div className="report-details-info">
                        <span>
                            <User size={16} />
                            {relato.autor?.nomeUsuario ?? "Usuário não disponível"}
                        </span>

                        <span>
                            <CalendarDays size={16} />
                            {dataFormatada}
                        </span>
                    </div>

                    <div className="report-details-section">
                        <h4>Descrição</h4>
                        <p>{relato.descricao}</p>
                    </div>

                    {relato.pagina && (
                        <div className="report-details-section">
                            <h4>Página onde ocorreu</h4>
                            <p>{relato.pagina}</p>
                        </div>
                    )}

                    <div className="report-details-section">
                        <h4>
                            <Image size={18} />
                            Imagens anexadas
                        </h4>

                        {relato.anexos.length > 0 ? (
                            <div className="report-details-images">
                                {relato.anexos.map((anexo, index) => (
                                    <a
                                        href={anexo}
                                        target="_blank"
                                        rel="noreferrer"
                                        key={`${anexo}-${index}`}
                                    >
                                        <img
                                            src={anexo}
                                            alt={`Anexo ${index + 1}`}
                                        />
                                    </a>
                                ))}
                            </div>
                        ) : (
                            <p>Nenhuma imagem anexada.</p>
                        )}
                    </div>

                    <div className="report-details-section">
                        <h4>Gerenciar relato</h4>

                        <label htmlFor="report-status">
                            Status
                        </label>

                        <select
                            id="report-status"
                            value={status}
                            onChange={(event) =>
                                setStatus(event.target.value as StatusRelato)
                            }
                            disabled={salvando}
                        >
                            <option value="aberto">Aberto</option>
                            <option value="em_andamento">Em andamento</option>
                            <option value="resolvido">Resolvido</option>
                        </select>

                        <label htmlFor="report-response">
                            Resposta ao usuário
                        </label>

                        <textarea
                            id="report-response"
                            value={resposta}
                            onChange={(event) =>
                                setResposta(event.target.value)
                            }
                            placeholder="Escreva uma resposta para o usuário..."
                            maxLength={1000}
                            rows={4}
                            disabled={salvando}
                        />

                        <small>{resposta.length}/1000 caracteres</small>
                    </div>

                </div>

                <footer className="report-details-footer">
                    <button
                        type="button"
                        className="report-details-cancel"
                        onClick={onClose}
                        disabled={salvando}
                    >
                        Fechar
                    </button>

                    <button
                        type="button"
                        className="report-details-save"
                        onClick={handleSave}
                        disabled={salvando}
                    >
                        {salvando ? "Salvando..." : "Salvar alterações"}
                    </button>
                </footer>
            </section>
        </div>
    );
}

export default ReportDetails;
