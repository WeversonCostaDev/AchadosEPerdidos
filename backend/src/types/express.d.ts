import type { UsuarioPublico } from "./usuario.js";

// Informa ao TypeScript que, após passar pelo middleware "autenticar",
// a requisição carrega o usuário logado em request.usuario.
declare global {
    namespace Express {
        interface Request {
            usuario?: UsuarioPublico;
        }
    }
}

export {};