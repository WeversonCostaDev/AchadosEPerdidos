import { z } from "zod";
import { nomeUsuarioSchema, senhaSchema } from "./auth.schema.js";

export const atualizarPerfilSchema = z.object({
    nomeUsuario: nomeUsuarioSchema,
}, "Envie os dados do perfil em formato JSON.");

export type AtualizarPerfilInput = z.infer<typeof atualizarPerfilSchema>;

export const alterarSenhaSchema = z.object({
    senhaAtual: z.string("Senha atual é obrigatória.").min(1, "Senha atual é obrigatória."),
    novaSenha: senhaSchema,
}, "Envie os dados da troca de senha em formato JSON.");

export type AlterarSenhaInput = z.infer<typeof alterarSenhaSchema>;