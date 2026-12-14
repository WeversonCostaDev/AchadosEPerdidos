
import { CalendarDays, User, Paperclip } from "lucide-react";

import type { IRelato } from "../../../services/adminService";

import "./ReportCard.css";

interface ReportCardProps {
    relato: IRelato;
    onClick: () => void;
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

function ReportCard({ relato, onClick }: ReportCardProps) {
    const dataFormatada = new Date(relato.criadoEm).toLocaleDateString(
        "pt-BR"
    );

    return (
        <article
            className="report-card"
            onClick={onClick}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onClick();
                }
            }}
        >

            <div className="report-card-header">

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

            <p className="report-description">
                {relato.descricao}
            </p>

            <div className="report-card-footer">

                <span>
                    <User size={16} />
                    {relato.autor?.nomeUsuario ?? "Usuário não disponível"}
                </span>

                <span>
                    <CalendarDays size={16} />
                    {dataFormatada}
                </span>

                {relato.anexos.length > 0 && (
                    <span>
                        <Paperclip size={16} />
                        {relato.anexos.length} anexo(s)
                    </span>
                )}

            </div>

        </article>
    );
}

export default ReportCard;
