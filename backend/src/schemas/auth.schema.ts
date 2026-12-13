import { z } from "zod";

// Regras reaproveitadas no cadastro e no perfil (editar nome / e-mail / trocar senha).
export const nomeUsuarioSchema = z
    .string("Nome de usuário é obrigatório.")
    .trim()
    .min(3, "O nome de usuário deve ter no mínimo 3 caracteres.")
    .max(30, "O nome de usuário deve ter no máximo 30 caracteres.")
    .regex(/^[a-zA-Z0-9_]+$/, "Use apenas letras, números e underline (_).");

export const emailSchema = z
    .string("E-mail é obrigatório.")
    .trim()
    .toLowerCase()
    .max(255, "O e-mail deve ter no máximo 255 caracteres.")
    .pipe(z.email("E-mail inválido."));

export const senhaSchema = z
    .string("Senha é obrigatória.")
    .min(8, "A senha deve ter no mínimo 8 caracteres.")
    // o bcrypt ignora tudo além de 72 bytes
    .max(72, "A senha deve ter no máximo 72 caracteres.")
    .regex(/[a-zA-Z]/, "A senha deve conter ao menos uma letra.")
    .regex(/[0-9]/, "A senha deve conter ao menos um número.");

export const cadastroSchema = z.object({
    // Opcional e tolerante: é só uma SUGESTÃO. O servidor limpa os caracteres inválidos e,
    // se faltar ou já existir, gera um nome válido e único (veja auth.service.ts).
    nomeUsuario: z.string("Nome de usuário inválido.").trim().max(255, "Nome de usuário muito longo.").optional(),
    email: emailSchema,
    senha: senhaSchema,
}, "Envie os dados do cadastro em formato JSON.");

export type CadastroInput = z.infer<typeof cadastroSchema>;

// No login NÃO aplicamos as regras de complexidade da senha: só exigimos que venha preenchida.
export const loginSchema = z.object({
    email: z.string("E-mail é obrigatório.").trim().toLowerCase().min(1, "E-mail é obrigatório."),
    senha: z.string("Senha é obrigatória.").min(1, "Senha é obrigatória."),
}, "Envie os dados de login em formato JSON.");

export type LoginInput = z.infer<typeof loginSchema>;