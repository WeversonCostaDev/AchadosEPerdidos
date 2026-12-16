
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";

import AnnouncementCard, {
    type IAnuncio,
    type TipoAnuncio
} from "../../announcementFeed/annoucementCard/AnnouncementCard";

import {
    getMyAnnouncements,
    type StatusAnuncio
} from "../../../services/announcementService";

import Pagination from "../../pagination/Pagination";

import "./MyAnnouncements.css";

type FiltroAnuncio = "todos" | TipoAnuncio;
type FiltroStatus = "todos" | StatusAnuncio;

function MyAnnouncements() {
    const [anuncios, setAnuncios] = useState<IAnuncio[]>([]);

    const [filtro, setFiltro] = useState<FiltroAnuncio>("todos");
    const [status, setStatus] = useState<FiltroStatus>("todos");
    const [pesquisa, setPesquisa] = useState("");

    const [pagina, setPagina] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);

    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        async function carregarAnuncios() {
            try {
                setCarregando(true);

                const resultado = await getMyAnnouncements(pagina, 10, {
                    tipo: filtro === "todos" ? undefined : filtro,
                    status: status === "todos" ? undefined : status,
                    busca: pesquisa || undefined,
                });

                setAnuncios(resultado.anuncios);
                setTotalPaginas(resultado.paginacao.totalPaginas);

            } catch (error) {
                const mensagem = error instanceof Error
                    ? error.message
                    : "Erro ao carregar seus anúncios.";

                toast.error(mensagem);
            } finally {
                setCarregando(false);
            }
        }

        carregarAnuncios();
    }, [pagina, filtro, status, pesquisa]);

    function handleFiltroChange(novoFiltro: FiltroAnuncio) {
        setFiltro(novoFiltro);
        setPagina(1);
    }

    function handleStatusChange(novoStatus: FiltroStatus) {
        setStatus(novoStatus);
        setPagina(1);
    }

    function handlePesquisaChange(novaPesquisa: string) {
        setPesquisa(novaPesquisa);
        setPagina(1);
    }

    return (
        <section className="my-announcements">
            <div className="my-announcements-header">
                <div>
                    <h2>Meus anúncios</h2>
                    <p>Gerencie suas publicações de objetos perdidos e encontrados.</p>
                </div>
            </div>

            <div className="my-announcements-search">
                <Search size={20} />

                <input
                    type="text"
                    placeholder="Pesquisar por objeto ou localização..."
                    value={pesquisa}
                    onChange={(event) => handlePesquisaChange(event.target.value)}
                />
            </div>

            <div className="my-announcements-filters">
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

                <select
                    value={status}
                    onChange={(event) => handleStatusChange(
                        event.target.value as FiltroStatus
                    )}
                >
                    <option value="todos">Todos os status</option>
                    <option value="ativo">Ativos</option>
                    <option value="resolvido">Resolvidos</option>
                </select>
            </div>

            <div className="announcement-list">
                {carregando ? (
                    <p className="announcement-empty">
                        Carregando seus anúncios...
                    </p>
                ) : anuncios.length > 0 ? (
                    anuncios.map((anuncio) => (
                        <AnnouncementCard
                            key={anuncio.id}
                            anuncio={anuncio}
                            modo="gerenciamento"
                        />
                    ))
                ) : (
                    <p className="announcement-empty">
                        Você ainda não possui anúncios.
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
    );
}

export default MyAnnouncements;
