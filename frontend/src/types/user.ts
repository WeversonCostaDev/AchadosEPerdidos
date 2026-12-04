export interface IUser {
    id: number;
    username: string;
    name: string;
    lastName: string;
    email: string;
    phone: string;
    avatarUrl: string | null;
};
export interface UsuarioPublico {
    id: number;
    nomeUsuario: string;
    sobrenome:string;
    email: string;
    avatarUrl: string | null;
    telefone: string | null;
    perfil: PerfilUsuario;
    status: StatusUsuario;
    criadoEm: Date;
}

export type PerfilUsuario = "comum" | "admin";
export type StatusUsuario = "ativo" | "bloqueado";