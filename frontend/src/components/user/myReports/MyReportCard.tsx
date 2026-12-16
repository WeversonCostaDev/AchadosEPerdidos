
import { CalendarDays, Paperclip, MessageSquareText } from "lucide-react";

import type { IRelatoUsuario } from "../../../services/reportService";

import "./MyReportCard.css";

interface MyReportCardProps {
    relato: IRelatoUsuario;
}

const tiposRelato = {
    bug: "Bug ou erro no sistema",
    dificuldade: "Dificuldade de uso",
    sugestao: "Sugestão de melhoria",
    outro: "Outro"
};

const statusRelato = {
    aberto: "Aberto",
    em_andamento: "Em andamento",
    resolvido: "Resolvido"
};

function MyReportCard({ relato }: MyReportCardProps) {
    const dataFormatada = new Date(relato.criadoEm).toLocaleDateString("pt-BR");

    const atualizacaoFormatada = new Date(
        relato.atualizadoEm
    ).toLocaleDateString("pt-BR");

    return (
        <article className="my-report-card">

            <div className="my-report-card-header">
                <div>
                    <span className={`report-type report-type-${relato.tipo}`}>
                        {tiposRelato[relato.tipo]}
                    </span>

                    <h3>{relato.titulo}</h3>
                </div>

                <span className={`report-status report-status-${relato.status}`}>
                    {statusRelato[relato.status]}
                </span>
            </div>

            <p className="my-report-description">
                {relato.descricao}
            </p>

            <div className="my-report-card-footer">

                <span>
                    <CalendarDays size={16} />
                    Enviado em {dataFormatada}
                </span>

                <span>
                    <CalendarDays size={16} />
                    Atualizado em {atualizacaoFormatada}
                </span>

                {relato.anexos.length > 0 && (
                    <span>
                        <Paperclip size={16} />
                        {relato.anexos.length} anexo(s)
                    </span>
                )}

            </div>

            {relato.resposta && (
                <div className="my-report-response">
                    <div className="my-report-response-header">
                        <MessageSquareText size={18} />
                        <strong>Resposta da administração</strong>
                    </div>

                    <p>{relato.resposta}</p>
                </div>
            )}

        </article>
    );
}

export default MyReportCard;
