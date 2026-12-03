export type PerfilUsuario = "comum" | "admin";
export type StatusUsuario = "ativo" | "bloqueado";

// Usuário completo
export interface Usuario {
    id: number;
    nomeUsuario: string;
    email: string;
    senhaHash: string;
    avatarUrl: string | null;
    perfil: PerfilUsuario;
    status: StatusUsuario;
    criadoEm: Date;
}

// Usuário que pode ser enviado ao front
export type UsuarioPublico = Omit<Usuario, "senhaHash">;

export function paraPublico(usuario: Usuario): UsuarioPublico {
    const { senhaHash: _senhaHash, ...publico } = usuario;
    return publico;
}