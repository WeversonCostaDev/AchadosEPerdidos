import { z } from "zod";
import { emailSchema, nomeUsuarioSchema, senhaSchema } from "./auth.schema.js";

// Nome e sobrenome: opcionais. "" ou null apagam o valor salvo.
function textoOpcional(rotulo: string) {
    return z
        .string(`${rotulo} inválido.`)
        .trim()
        .max(50, `${rotulo} deve ter no máximo 50 caracteres.`)
        .regex(/^[\p{L}\p{M}' -]*$/u, `${rotulo} deve ter apenas letras, espaços, apóstrofo e hífen.`)
        .nullable()
        .transform((valor) => (valor === "" ? null : valor))
        .optional();
}

// Telefone: aceita "(85) 99999-9999", "85999999999", "+55 85 99999-9999"...
// Guarda só os dígitos (10 a 13, contando DDD e, se houver, o 55 do país).
const telefoneSchema = z
    .string("Telefone inválido.")
    .trim()
    .regex(/^[\d\s()+-]*$/, "Telefone inválido. Use apenas números, espaços, parênteses, + e -.")
    .transform((valor) => valor.replace(/\D/g, ""))
    .refine(
        (digitos) => digitos === "" || (digitos.length >= 10 && digitos.length <= 13),
        "Telefone inválido. Informe o DDD e o número (ex.: 85999999999).",
    )
    .nullable()
    .transform((valor) => (valor === "" ? null : valor))
    .optional();

// Atualização PARCIAL: só os campos enviados são alterados; o que não vier fica como está.
// Campos desconhecidos (ex.: perfil, status, id) são descartados pelo zod.
export const atualizarPerfilSchema = z
    .object({
        nomeUsuario: nomeUsuarioSchema.optional(),
        nome: textoOpcional("Nome"),
        sobrenome: textoOpcional("Sobrenome"),
        email: emailSchema.optional(),
        telefone: telefoneSchema,
    }, "Envie os dados do perfil em formato JSON.")
    .refine(
        (dados) => Object.values(dados).some((valor) => valor !== undefined),
        "Envie ao menos um campo para atualizar.",
    );

export type AtualizarPerfilInput = z.infer<typeof atualizarPerfilSchema>;

export const alterarSenhaSchema = z.object({
    senhaAtual: z.string("Senha atual é obrigatória.").min(1, "Senha atual é obrigatória."),
    novaSenha: senhaSchema,
}, "Envie os dados da troca de senha em formato JSON.");

export type AlterarSenhaInput = z.infer<typeof alterarSenhaSchema>;