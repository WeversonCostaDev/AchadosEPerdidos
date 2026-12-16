
import { useEffect, useState } from "react";
import { Search, PlusCircle } from "lucide-react";
import { toast } from "sonner";

import CreateAnnouncement from "../createAnnouncement/CreateAnnouncement";

import AnnouncementCard, {
    type IAnuncio,
    type TipoAnuncio
} from "./annoucementCard/AnnouncementCard";

import { getAnnouncements } from "../../services/announcementService";

import Pagination from "../pagination/Pagination";

import "./AnnouncementFeed.css";

type FiltroAnuncio = "todos" | TipoAnuncio;

function AnnouncementFeed() {
    const [filtro, setFiltro] = useState<FiltroAnuncio>("todos");
    const [pesquisa, setPesquisa] = useState("");
    const [mostrarModal, setMostrarModal] = useState(false);

    const [anuncios, setAnuncios] = useState<IAnuncio[]>([]);
    const [pagina, setPagina] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);

    const [carregando, setCarregando] = useState(true);
    const [atualizacao, setAtualizacao] = useState(0);

    useEffect(() => {
        async function carregarAnuncios() {
            try {
                setCarregando(true);

                const resultado = await getAnnouncements(pagina, 10, {
                    tipo: filtro === "todos" ? undefined : filtro,
                    busca: pesquisa || undefined,
                });

                setAnuncios(resultado.anuncios);
                setTotalPaginas(resultado.paginacao.totalPaginas);

            } catch (error) {
                const mensagem = error instanceof Error
                    ? error.message
                    : "Erro ao carregar anúncios.";

                toast.error(mensagem);
            } finally {
                setCarregando(false);
            }
        }

        carregarAnuncios();
    }, [pagina, filtro, pesquisa, atualizacao]);

    function handleFiltroChange(novoFiltro: FiltroAnuncio) {
        setFiltro(novoFiltro);
        setPagina(1);
    }

    function handlePesquisaChange(novaPesquisa: string) {
        setPesquisa(novaPesquisa);
        setPagina(1);
    }

    function handleAtualizarLista() {
        setAtualizacao(valor => valor + 1);
    }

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
                        onChange={(event) => handlePesquisaChange(event.target.value)}
                    />
                </div>

                <div className="announcement-feed-filters">
                    <button
                        className={filtro === "todos" ? "active" : ""}
                        onClick={() => handleFiltroChange("todos")}
                    >
                        Todos
                    </button>

                    <button
                        className={filtro === "perdido" ? "active" : ""}
                        onClick={() => handleFiltroChange("perdido")}
                    >
                        Perdidos
                    </button>

                    <button
                        className={filtro === "encontrado" ? "active" : ""}
                        onClick={() => handleFiltroChange("encontrado")}
                    >
                        Encontrados
                    </button>
                </div>

                <div className="announcement-list">
                    {carregando ? (
                        <p className="announcement-empty">
                            Carregando publicações...
                        </p>
                    ) : anuncios.length > 0 ? (
                        anuncios.map((anuncio) => (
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

                {!carregando && anuncios.length > 0 && (
                    <Pagination
                        paginaAtual={pagina}
                        totalPaginas={totalPaginas}
                        aoMudarPagina={setPagina}
                    />
                )}
            </section>

            {mostrarModal && (
                <CreateAnnouncement
                    onClose={() => {
                        setMostrarModal(false);
                        handleAtualizarLista();
                    }}
                />
            )}
        </>
    );
}

export default AnnouncementFeed;
