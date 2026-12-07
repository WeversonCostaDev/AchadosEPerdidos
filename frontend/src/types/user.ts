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
    nome: string | null;
    sobrenome:string | null;
    email: string;
    avatarUrl: string | null;
    telefone: string | null;
    perfil: PerfilUsuario;
    status: StatusUsuario;
    criadoEm: Date;
}

export interface UsuarioExibicao {
    nome: string;
    sobrenome: string;
    email: string;
    telefone: string;
    avatarUrl:string;
}

export type PerfilUsuario = "comum" | "admin";
export type StatusUsuario = "ativo" | "bloqueado";

export type AtualizarPerfilInput = Partial<
    Pick<UsuarioPublico, "nomeUsuario" | "nome" | "sobrenome" | "email" | "telefone">
>;