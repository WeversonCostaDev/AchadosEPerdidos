
import { useEffect, useState } from "react";
import { Search, PlusCircle } from "lucide-react";
import { toast } from "sonner";

import CreateAnnouncement from "../createAnnouncement/CreateAnnouncement";

import AnnouncementCard, {
    type IAnuncio,
    type TipoAnuncio
} from "./annoucementCard/AnnouncementCard";

import { getAnnouncements } from "../../services/announcementService";

import "./AnnouncementFeed.css";

type FiltroAnuncio = "todos" | TipoAnuncio;

function AnnouncementFeed() {
    const [filtro, setFiltro] = useState<FiltroAnuncio>("todos");
    const [pesquisa, setPesquisa] = useState("");
    const [mostrarModal, setMostrarModal] = useState(false);
    const [anuncios, setAnuncios] = useState<IAnuncio[]>([]);
    const [carregando, setCarregando] = useState(true);

    async function carregarAnuncios() {
        try {
            setCarregando(true);

            const dados = await getAnnouncements();

            setAnuncios(dados);
        } catch (error) {
            const mensagem = error instanceof Error
                ? error.message
                : "Erro ao carregar anúncios.";

            toast.error(mensagem);
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarAnuncios();
    }, []);

    const anunciosFiltrados = anuncios.filter((anuncio) => {
        const correspondeTipo =
            filtro === "todos" || anuncio.tipo === filtro;

        const correspondePesquisa =
            anuncio.titulo.toLowerCase().includes(pesquisa.toLowerCase()) ||
            anuncio.local.toLowerCase().includes(pesquisa.toLowerCase());

        return correspondeTipo && correspondePesquisa;
    });

    return (
        <>
            <section className="announcement-feed">
                <div className="announcement-feed-header">
                    <div>
                        <h2>Comunidade AchaAqui</h2>
                        <p>Ajude pessoas a encontrar seus objetos perdidos.</p>
                    </div>

                    <button
                        className="create-announcement-button"
                        onClick={() => setMostrarModal(true)}
                    >
                        <PlusCircle size={19} />
                        Criar publicação
                    </button>
                </div>

                <div className="announcement-feed-search">
                    <Search size={20} />

                    <input
                        type="text"
                        placeholder="Pesquisar por objeto ou localização..."
                        value={pesquisa}
                        onChange={(event) => setPesquisa(event.target.value)}
                    />
                </div>

                <div className="announcement-feed-filters">
                    <button
                        className={filtro === "todos" ? "active" : ""}
                        onClick={() => setFiltro("todos")}
                    >
                        Todos
                    </button>

                    <button
                        className={filtro === "perdido" ? "active" : ""}
                        onClick={() => setFiltro("perdido")}
                    >
                        Perdidos
                    </button>

                    <button
                        className={filtro === "encontrado" ? "active" : ""}
                        onClick={() => setFiltro("encontrado")}
                    >
                        Encontrados
                    </button>
                </div>

                <div className="announcement-list">
                    {carregando ? (
                        <p className="announcement-empty">
                            Carregando publicações...
                        </p>
                    ) : anunciosFiltrados.length > 0 ? (
                        anunciosFiltrados.map((anuncio) => (
                            <AnnouncementCard
                                key={anuncio.id}
                                anuncio={anuncio}
                            />
                        ))
                    ) : (
                        <p className="announcement-empty">
                            Nenhuma publicação encontrada.
                        </p>
                    )}
                </div>
            </section>

            {mostrarModal && (
                <CreateAnnouncement
                    onClose={() => {
                        setMostrarModal(false);
                        carregarAnuncios();
                    }}
                />
            )}
        </>
    );
}

export default AnnouncementFeed;
