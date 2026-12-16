
import { UserRound, Mail, CalendarDays, ChevronRight } from "lucide-react";

import type { UsuarioPublico } from "../../../types/user";

import "./UserCard.css";

interface UserCardProps {
    usuario: UsuarioPublico;
    onClick: () => void;
}

function UserCard({ usuario, onClick }: UserCardProps) {
    const nomeCompleto = [usuario.nome, usuario.sobrenome]
        .filter(Boolean)
        .join(" ");

    return (
        <button
            type="button"
            className="user-card"
            onClick={onClick}
        >
            <div className="user-card-avatar">
                {usuario.avatarUrl ? (
                    <img src={usuario.avatarUrl} alt={usuario.nomeUsuario} />
                ) : (
                    <UserRound size={24} />
                )}
            </div>

            <div className="user-card-info">
                <h3>{nomeCompleto || usuario.nomeUsuario}</h3>
                <span className="user-card-username">
                    @{usuario.nomeUsuario}
                </span>

                <div className="user-card-email">
                    <Mail size={15} />
                    <span>{usuario.email}</span>
                </div>
            </div>

            <div className="user-card-status">
                <span className={`user-status ${usuario.status}`}>
                    {usuario.status === "ativo" ? "Ativo" : "Bloqueado"}
                </span>

                <span className={`user-profile ${usuario.perfil}`}>
                    {usuario.perfil === "admin" ? "Administrador" : "Usuário"}
                </span>
            </div>

            <ChevronRight size={20} className="user-card-arrow" />
        </button>
    );
}

export default UserCard;
