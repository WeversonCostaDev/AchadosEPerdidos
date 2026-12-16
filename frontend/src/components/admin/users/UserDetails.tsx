
import { useEffect, useState } from "react";
import {
    X,
    UserRound,
    Mail,
    Phone,
    CalendarDays,
    Shield,
    User,
    Trash2
} from "lucide-react";
import { toast } from "sonner";

import {
    getUserById,
    updateUserStatus,
    deleteUser
} from "../../../services/adminService";

import type {
    UsuarioPublico,
    StatusUsuario
} from "../../../types/user";

import "./UserDetails.css";

interface UserDetailsProps {
    usuarioId: number;
    onClose: () => void;
    onUpdated: () => void;
}

function UserDetails({
    usuarioId,
    onClose,
    onUpdated
}: UserDetailsProps) {
    const [usuario, setUsuario] = useState<UsuarioPublico | null>(null);
    const [loading, setLoading] = useState(true);
    const [atualizandoStatus, setAtualizandoStatus] = useState(false);
    const [excluindo, setExcluindo] = useState(false);

    useEffect(() => {
        async function carregarUsuario() {
            try {
                setLoading(true);

                const resultado = await getUserById(usuarioId);
                setUsuario(resultado);
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Erro ao carregar usuário."
                );
            } finally {
                setLoading(false);
            }
        }

        carregarUsuario();
    }, [usuarioId]);

    async function handleStatusChange() {
        if (!usuario || excluindo) return;

        const novoStatus: StatusUsuario =
            usuario.status === "ativo" ? "bloqueado" : "ativo";

        try {
            setAtualizandoStatus(true);

            const usuarioAtualizado = await updateUserStatus(
                usuario.id,
                novoStatus
            );

            setUsuario(usuarioAtualizado);
            toast.success("Status do usuário atualizado!");
            onUpdated();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Erro ao atualizar status."
            );
        } finally {
            setAtualizandoStatus(false);
        }
    }

    async function handleDeleteUser() {
        if (!usuario || atualizandoStatus) return;

        const confirmou = window.confirm(
            `Tem certeza que deseja excluir o usuário ${usuario.nomeUsuario}? Essa ação não poderá ser desfeita.`
        );

        if (!confirmou) return;

        try {
            setExcluindo(true);

            await deleteUser(usuario.id);

            toast.success("Usuário excluído com sucesso!");

            onClose();
            onUpdated();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Erro ao excluir usuário."
            );
        } finally {
            setExcluindo(false);
        }
    }

    if (loading) {
        return (
            <div className="user-details-overlay">
                <div className="user-details-modal">
                    <p>Carregando dados do usuário...</p>
                </div>
            </div>
        );
    }

    if (!usuario) {
        return (
            <div className="user-details-overlay">
                <div className="user-details-modal">
                    <button type="button" onClick={onClose}>
                        <X size={20} />
                    </button>

                    <p>Não foi possível carregar os dados do usuário.</p>
                </div>
            </div>
        );
    }

    const nomeCompleto = [usuario.nome, usuario.sobrenome]
        .filter(Boolean)
        .join(" ");

    return (
        <div className="user-details-overlay" onClick={onClose}>
            <section
                className="user-details-modal"
                onClick={(event) => event.stopPropagation()}
            >
                <header className="user-details-header">
                    <div>
                        <h2>Detalhes do usuário</h2>
                        <p>Consulte as informações da conta.</p>
                    </div>

                    <button type="button" onClick={onClose}>
                        <X size={22} />
                    </button>
                </header>

                <div className="user-details-profile">
                    <div className="user-details-avatar">
                        {usuario.avatarUrl ? (
                            <img
                                src={usuario.avatarUrl}
                                alt={usuario.nomeUsuario}
                            />
                        ) : (
                            <UserRound size={32} />
                        )}
                    </div>

                    <div>
                        <h3>{nomeCompleto || usuario.nomeUsuario}</h3>
                        <span>@{usuario.nomeUsuario}</span>
                    </div>
                </div>

                <div className="user-details-information">
                    <div>
                        <Mail size={18} />
                        <span>{usuario.email}</span>
                    </div>

                    <div>
                        <Phone size={18} />
                        <span>{usuario.telefone || "Não informado"}</span>
                    </div>

                    <div>
                        <CalendarDays size={18} />
                        <span>
                            Cadastrado em{" "}
                            {new Date(usuario.criadoEm).toLocaleDateString("pt-BR")}
                        </span>
                    </div>

                    <div>
                        <Shield size={18} />
                        <span>
                            Perfil: {usuario.perfil === "admin"
                                ? "Administrador"
                                : "Usuário comum"}
                        </span>
                    </div>

                    <div>
                        <User size={18} />
                        <span>
                            Status: {usuario.status === "ativo"
                                ? "Ativo"
                                : "Bloqueado"}
                        </span>
                    </div>
                </div>

                <footer className="user-details-actions">
                    <button
                        type="button"
                        className="user-details-close"
                        onClick={onClose}
                        disabled={excluindo || atualizandoStatus}
                    >
                        Fechar
                    </button>

                    {usuario.perfil !== "admin" && (
                        <>
                            <button
                                type="button"
                                className="user-details-delete"
                                onClick={handleDeleteUser}
                                disabled={excluindo || atualizandoStatus}
                            >
                                <Trash2 size={16} />

                                {excluindo
                                    ? "Excluindo..."
                                    : "Excluir usuário"}
                            </button>

                            <button
                                type="button"
                                className={
                                    usuario.status === "ativo"
                                        ? "user-details-block"
                                        : "user-details-activate"
                                }
                                onClick={handleStatusChange}
                                disabled={atualizandoStatus || excluindo}
                            >
                                {atualizandoStatus
                                    ? "Atualizando..."
                                    : usuario.status === "ativo"
                                        ? "Bloquear usuário"
                                        : "Ativar usuário"}
                            </button>
                        </>
                    )}
                </footer>
            </section>
        </div>
    );
}

export default UserDetails;
