import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../errors/AppError.js";

// O token guarda apenas o id do usuário (campo padrão "sub").
// Perfil e status são sempre lidos do banco a cada requisição, assim um
// bloqueio feito pelo admin vale imediatamente, sem esperar o token expirar.
export function gerarToken(usuarioId: number): string {
    return jwt.sign({}, env.jwt.segredo, {
        subject: String(usuarioId),
        expiresIn: env.jwt.expiracao as NonNullable<SignOptions["expiresIn"]>,
        algorithm: "HS256",
    });
}

// Retorna o id do usuário dono do token, ou lança 401 se for inválido/expirado.
export function verificarToken(token: string): number {
    try {
        const payload = jwt.verify(token, env.jwt.segredo, { algorithms: ["HS256"] });
        if (typeof payload === "string" || payload.sub === undefined) {
            throw new Error("Payload inesperado");
        }
        const id = Number(payload.sub);
        if (!Number.isInteger(id)) {
            throw new Error("Subject inválido");
        }
        return id;
    } catch {
        throw new AppError(401, "Token inválido ou expirado.");
    }
}