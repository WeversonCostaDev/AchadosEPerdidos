
import "./Pagination.css";

interface PaginationProps {
    paginaAtual: number;
    totalPaginas: number;
    aoMudarPagina: (pagina: number) => void;
}

function Pagination({
    paginaAtual,
    totalPaginas,
    aoMudarPagina
}: PaginationProps) {
    if (totalPaginas <= 1) return null;

    return (
        <div className="pagination">
            <button
                type="button"
                disabled={paginaAtual <= 1}
                onClick={() => aoMudarPagina(paginaAtual - 1)}
            >
                Anterior
            </button>

            <span>
                Página {paginaAtual} de {totalPaginas}
            </span>

            <button
                type="button"
                disabled={paginaAtual >= totalPaginas}
                onClick={() => aoMudarPagina(paginaAtual + 1)}
            >
                Próxima
            </button>
        </div>
    );
}

export default Pagination;
