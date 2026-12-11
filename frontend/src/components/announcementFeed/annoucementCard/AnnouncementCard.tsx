
import { MapPin, CalendarDays } from "lucide-react";
import "./AnnouncementCard.css";

export type TipoAnuncio = "perdido" | "encontrado";

export interface IAnuncio {
    id: number;
    usuario: string;
    titulo: string;
    descricao: string;
    tipo: TipoAnuncio;
    local: string;
    data: string;
    imagem: string;
}

interface IAnnouncementCardProps {
    anuncio: IAnuncio;
}

function AnnouncementCard({ anuncio }: IAnnouncementCardProps) {
    return (
        <article className="announcement-card">
            <div className="announcement-card-header">
                <span>{anuncio.usuario}</span>

                <span className={`announcement-type ${anuncio.tipo}`}>
                    {anuncio.tipo === "perdido" ? "Perdido" : "Encontrado"}
                </span>
            </div>

            <img
                className="announcement-image"
                src={anuncio.imagem}
                alt={anuncio.titulo}
            />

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
        </article>
    );
}

export default AnnouncementCard;
