
import { useEffect, useState } from "react";
import {
    getMyReports,
    type IRelatoUsuario,
    type IPaginacaoRelatos
} from "../../../services/reportService";

import Pagination from "../../pagination/Pagination";

import MyReportCard from "./myReportCard";

import "./MyReports.css";

function MyReports() {
    const [relatos, setRelatos] = useState<IRelatoUsuario[]>([]);
    const [paginacao, setPaginacao] = useState<IPaginacaoRelatos | null>(null);

    const [paginaAtual, setPaginaAtual] = useState(1);
    const [carregando, setCarregando] = useState(true);

    const [erro, setErro] = useState("");
    const [atualizacao, setAtualizacao] = useState(0);

    useEffect(() => {
        async function carregarRelatos() {
            try {
                setCarregando(true);
                setErro("");

                const resultado = await getMyReports(paginaAtual, 10);

                setRelatos(resultado.relatos);
                setPaginacao(resultado.paginacao);

            } catch (erro) {
                setErro(
                    erro instanceof Error
                        ? erro.message
                        : "Erro ao carregar seus relatos."
                );
            } finally {
                setCarregando(false);
            }
        }

        carregarRelatos();

    }, [paginaAtual, atualizacao]);

    return (
        <section className="my-reports">

            <header className="my-reports-header">
                <div>
                    <h2>Meus relatos</h2>
                    <p>
                        Acompanhe os problemas e sugestões que você enviou.
                    </p>
                </div>
            </header>

            <div className="my-reports-list">

                {carregando && (
                    <p>Carregando seus relatos...</p>
                )}

                {!carregando && erro && (
                    <div className="my-reports-error">
                        <p>{erro}</p>

                        <button
                            type="button"
                            onClick={() => setAtualizacao((atual) => atual + 1)}
                        >
                            Tentar novamente
                        </button>
                    </div>
                )}

                {!carregando && !erro && relatos.length === 0 && (
                    <p className="my-reports-empty">
                        Você ainda não enviou nenhum relato.
                    </p>
                )}

                {!carregando && !erro && relatos.map((relato) => (
                    <MyReportCard
                        key={relato.id}
                        relato={relato}
                    />
                ))}

            </div>

            {!carregando && !erro && relatos.length > 0 && paginacao && (
                <Pagination
                    paginaAtual={paginaAtual}
                    totalPaginas={paginacao.totalPaginas}
                    aoMudarPagina={setPaginaAtual}
                />
            )}

        </section>
    );
}

export default MyReports;
