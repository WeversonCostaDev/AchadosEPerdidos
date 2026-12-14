
import { useEffect, useState } from "react";

import {
    getReports,
    type IRelato,
    type StatusRelato
} from "../../../services/adminService";

import type { TipoRelato } from "../../../services/reportService";

import ReportCard from "./ReportCard";
import ReportDetails from "./ReportDetails";

import "./ReportsManagement.css";

function ReportsManagement() {
    const [relatos, setRelatos] = useState<IRelato[]>([]);
    const [status, setStatus] = useState<StatusRelato | "">("");
    const [tipo, setTipo] = useState<TipoRelato | "">("");

    const [pagina, setPagina] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);

    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState("");

    const [relatoSelecionado, setRelatoSelecionado] = useState<number | null>(null);

    // Controla quando a lista precisa ser carregada novamente.
    const [atualizacao, setAtualizacao] = useState(0);

    useEffect(() => {
        async function carregarRelatos() {
            try {
                setLoading(true);
                setErro("");

                const resultado = await getReports(pagina, 10, {
                    status: status || undefined,
                    tipo: tipo || undefined
                });

                setRelatos(resultado.relatos);
                setTotalPaginas(resultado.paginacao.totalPaginas);

            } catch (error) {
                setErro(
                    error instanceof Error
                        ? error.message
                        : "Erro ao carregar relatos."
                );
            } finally {
                setLoading(false);
            }
        }

        carregarRelatos();
    }, [pagina, status, tipo, atualizacao]);

    function handleStatusChange(valor: string) {
        setStatus(valor as StatusRelato | "");
        setPagina(1);
    }

    function handleTipoChange(valor: string) {
        setTipo(valor as TipoRelato | "");
        setPagina(1);
    }

    function handleAtualizarLista() {
        setAtualizacao((atual) => atual + 1);
    }

    return (
        <section className="reports-management">

            <header className="reports-header">
                <div>
                    <h2>Relatos dos usuários</h2>
                    <p>
                        Acompanhe os problemas e sugestões enviados pelos usuários.
                    </p>
                </div>
            </header>

            <div className="reports-filters">

                <div className="form-group">
                    <label htmlFor="filtro-status">Status</label>

                    <select
                        id="filtro-status"
                        value={status}
                        onChange={(event) =>
                            handleStatusChange(event.target.value)
                        }
                    >
                        <option value="">Todos os status</option>
                        <option value="aberto">Aberto</option>
                        <option value="em_andamento">Em andamento</option>
                        <option value="resolvido">Resolvido</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="filtro-tipo">Tipo</label>

                    <select
                        id="filtro-tipo"
                        value={tipo}
                        onChange={(event) =>
                            handleTipoChange(event.target.value)
                        }
                    >
                        <option value="">Todos os tipos</option>
                        <option value="bug">Bug ou erro</option>
                        <option value="dificuldade">Dificuldade de uso</option>
                        <option value="sugestao">Sugestão</option>
                        <option value="outro">Outro</option>
                    </select>
                </div>

            </div>

            <div className="reports-list">

                {loading && (
                    <p>Carregando relatos...</p>
                )}

                {!loading && erro && (
                    <div className="reports-error">
                        <p>{erro}</p>

                        <button
                            type="button"
                            onClick={handleAtualizarLista}
                        >
                            Tentar novamente
                        </button>
                    </div>
                )}

                {!loading && !erro && relatos.length === 0 && (
                    <p className="reports-empty">
                        Nenhum relato encontrado.
                    </p>
                )}

                {!loading && !erro && relatos.map((relato) => (
                    <ReportCard
                        key={relato.id}
                        relato={relato}
                        onClick={() => setRelatoSelecionado(relato.id)}
                    />
                ))}

            </div>

            {!loading && !erro && relatos.length > 0 && (
                <div className="reports-pagination">

                    <button
                        type="button"
                        disabled={pagina <= 1}
                        onClick={() => setPagina((atual) => atual - 1)}
                    >
                        Anterior
                    </button>

                    <span>
                        Página {pagina} de {totalPaginas}
                    </span>

                    <button
                        type="button"
                        disabled={pagina >= totalPaginas}
                        onClick={() => setPagina((atual) => atual + 1)}
                    >
                        Próxima
                    </button>

                </div>
            )}

            {relatoSelecionado !== null && (
                <ReportDetails
                    relatoId={relatoSelecionado}
                    onClose={() => setRelatoSelecionado(null)}
                    onUpdated={handleAtualizarLista}
                />
            )}

        </section>
    );
}

export default ReportsManagement;
