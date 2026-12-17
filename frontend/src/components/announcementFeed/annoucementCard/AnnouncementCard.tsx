
import { MapPin, CalendarDays } from "lucide-react";
import "./AnnouncementCard.css";

export type TipoAnuncio = "perdido" | "encontrado";

export interface IAnuncio {
    id: number;
    tipo: TipoAnuncio;
    titulo: string;
    categoria: string;
    descricao: string;
    local: string;
    data: string;
    status: string;
    criadoEm: string;
    imagens: string[];
    autor: {
        id: number;
        nomeExibicao: string;
        avatarUrl: string | null;
    };
}

interface IAnnouncementCardProps {
    anuncio: IAnuncio;
    modo?: "feed" | "gerenciamento";
    children?: React.ReactNode;
}

function AnnouncementCard({
    anuncio,
    modo = "feed",
    children
}: IAnnouncementCardProps) {
    return (
        <article className={`announcement-card ${modo}`}>
            <div className="announcement-card-header">
                <span>{anuncio.autor.nomeExibicao}</span>

                <span className={`announcement-type ${anuncio.tipo}`}>
                    {anuncio.tipo === "perdido" ? "Perdido" : "Encontrado"}
                </span>
            </div>

            {anuncio.imagens.length > 0 && (
                <img
                    className="announcement-image"
                    src={anuncio.imagens[0]}
                    alt={anuncio.titulo}
                />
            )}

            <div className="announcement-card-content">
                <h3>{anuncio.titulo}</h3>

                <p>{anuncio.descricao}</p>

                <div className="announcement-card-info">
                    <span>
                        <MapPin size={15} />
                        {anuncio.local}
                    </span>

                    <span>
                        <CalendarDays size={15} />
                        {anuncio.data}
                    </span>
                </div>
            </div>

            {children && (
                <div className="announcement-card-actions">
                    {children}
                </div>
            )}
        </article>
    );
}

export default AnnouncementCard;
