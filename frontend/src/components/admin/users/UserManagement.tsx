
import { useEffect, useState } from "react";

import {
    getUsers,
    type IFiltrosUsuarios
} from "../../../services/adminService";

import type {
    UsuarioPublico,
    StatusUsuario,
    PerfilUsuario
} from "../../../types/user";

import Pagination from "../../pagination/Pagination";
import UserDetails from "./UserDetails";
import UserCard from "./UserCard";

import "./UserManagement.css";

function UsersManagement() {
    const [usuarios, setUsuarios] = useState<UsuarioPublico[]>([]);

    const [busca, setBusca] = useState("");
    const [status, setStatus] = useState<StatusUsuario | "">("");
    const [perfil, setPerfil] = useState<PerfilUsuario | "">("");

    const [pagina, setPagina] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);

    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState("");

    const [atualizacao, setAtualizacao] = useState(0);
    const [usuarioSelecionado, setUsuarioSelecionado] = useState<number | null>(null);

    useEffect(() => {
        async function carregarUsuarios() {
            try {
                setLoading(true);
                setErro("");

                const filtros: IFiltrosUsuarios = {
                    busca: busca || undefined,
                    status: status || undefined,
                    perfil: perfil || undefined
                };

                const resultado = await getUsers(pagina, 10, filtros);

                setUsuarios(resultado.usuarios);
                setTotalPaginas(resultado.paginacao.totalPaginas);
            } catch (error) {
                setErro(
                    error instanceof Error
                        ? error.message
                        : "Erro ao carregar usuários."
                );
            } finally {
                setLoading(false);
            }
        }

        carregarUsuarios();
    }, [pagina, busca, status, perfil, atualizacao]);

    function handleStatusChange(novoStatus: StatusUsuario | "") {
        setStatus(novoStatus);
        setPagina(1);
    }

    function handlePerfilChange(novoPerfil: PerfilUsuario | "") {
        setPerfil(novoPerfil);
        setPagina(1);
    }

    function handleBuscaChange(novaBusca: string) {
        setBusca(novaBusca);
        setPagina(1);
    }

    function handleAtualizarLista() {
        setAtualizacao(valor => valor + 1);
    }

    return (
        <section className="users-management">
            <header className="users-management-header">
                <div>
                    <h2>Gerenciamento de usuários</h2>
                    <p>Consulte e gerencie os usuários cadastrados no sistema.</p>
                </div>
            </header>

            <div className="users-filters">
                <input
                    type="text"
                    placeholder="Buscar por nome ou e-mail..."
                    value={busca}
                    onChange={(event) => handleBuscaChange(event.target.value)}
                />

                <select
                    value={status}
                    onChange={(event) =>
                        handleStatusChange(event.target.value as StatusUsuario | "")
                    }
                >
                    <option value="">Todos os status</option>
                    <option value="ativo">Ativos</option>
                    <option value="bloqueado">Bloqueados</option>
                </select>

                <select
                    value={perfil}
                    onChange={(event) =>
                        handlePerfilChange(event.target.value as PerfilUsuario | "")
                    }
                >
                    <option value="">Todos os perfis</option>
                    <option value="comum">Usuários comuns</option>
                    <option value="admin">Administradores</option>
                </select>
            </div>

            {loading && <p>Carregando usuários...</p>}

            {!loading && erro && (
                <p className="users-error">{erro}</p>
            )}

            {!loading && !erro && usuarios.length === 0 && (
                <p>Nenhum usuário encontrado.</p>
            )}

            {!loading && !erro && usuarios.length > 0 && (
                <>
                    <div className="users-list">
                        {usuarios.map(usuario => (
                            <UserCard
                                key={usuario.id}
                                usuario={usuario}
                                onClick={() => setUsuarioSelecionado(usuario.id)}
                            />
                        ))}
                    </div>

                    <Pagination
                        paginaAtual={pagina}
                        totalPaginas={totalPaginas}
                        aoMudarPagina={setPagina}
                    />
                </>
            )}

            {usuarioSelecionado !== null && (
                <UserDetails
                    usuarioId={usuarioSelecionado}
                    onClose={() => setUsuarioSelecionado(null)}
                    onUpdated={handleAtualizarLista}
                />
            )}
        </section>
    );
}

export default UsersManagement;
