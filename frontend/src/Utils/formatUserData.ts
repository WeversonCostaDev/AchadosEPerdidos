import type { UsuarioPublico } from "../types/user";
import type { UsuarioExibicao } from "../types/user";

export function formatUserData(usuario: UsuarioPublico): UsuarioExibicao {
    return {

        nome: usuario.nome || "",
        sobrenome: usuario.sobrenome || "",
        email: usuario.email || "",
        telefone: usuario.telefone || "",
        avatarUrl: usuario.avatarUrl || ""
    };
}