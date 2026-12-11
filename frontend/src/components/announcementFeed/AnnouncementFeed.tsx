
import { useState } from "react";
import { Search, PlusCircle } from "lucide-react";

import CreateAnnouncement from "../createAnnouncement/CreateAnnouncement";

import AnnouncementCard, {
    type IAnuncio,
    type TipoAnuncio
} from "./annoucementCard/AnnouncementCard";

import "./AnnouncementFeed.css";

const anuncios: IAnuncio[] = [
    {
        id: 1,
        usuario: "Maria Silva",
        titulo: "Carteira preta perdida",
        descricao: "Perdi minha carteira próximo à praça. Contém documentos pessoais.",
        tipo: "perdido",
        local: "Centro",
        data: "10/12/2026",
        imagem: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600"
    },
    {
        id: 2,
        usuario: "João Santos",
        titulo: "Chaves encontradas",
        descricao: "Encontrei este molho de chaves próximo ao terminal rodoviário.",
        tipo: "encontrado",
        local: "Terminal rodoviário",
        data: "09/12/2026",
        imagem: "https://images.unsplash.com/photo-1582139329536-e7284fece509?w=600"
    },
    {
        id: 3,
        usuario: "Ana Costa",
        titulo: "Celular perdido",
        descricao: "Perdi meu celular nas proximidades da praça principal.",
        tipo: "perdido",
        local: "Praça principal",
        data: "08/12/2026",
        imagem: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600"
    }
];

type FiltroAnuncio = "todos" | TipoAnuncio;

function AnnouncementFeed() {
    const [filtro, setFiltro] = useState<FiltroAnuncio>("todos");
    const [pesquisa, setPesquisa] = useState("");
    const [mostrarModal, setMostrarModal] = useState(false);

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
                    {anunciosFiltrados.length > 0 ? (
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
                    onClose={() => setMostrarModal(false)}
                />
            )}
        </>
    );
}

export default AnnouncementFeed;
