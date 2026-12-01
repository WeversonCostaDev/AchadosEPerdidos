import bcrypt from "bcrypt";
import { AppError } from "../errors/AppError.js";
import * as usuarioRepository from "../repositories/usuario.repository.js";
import type { CadastroInput } from "../schemas/auth.schema.js";
import { paraPublico, type UsuarioPublico } from "../types/usuario.js";

// Quanto maior, mais seguro (e mais lento). Utilizei 10 porque pelo o que vi é padrão.
const CUSTO_HASH = 10;

export async function cadastrar(dados: CadastroInput): Promise<UsuarioPublico> {
    // Verifica os dois campos de uma vez para o front poder mostrar todos os erros juntos
    const [emailExistente, nomeExistente] = await Promise.all([
        usuarioRepository.buscarPorEmail(dados.email),
        usuarioRepository.buscarPorNomeUsuario(dados.nomeUsuario),
    ]);

    const conflitos: Record<string, string> = {};
    if (emailExistente) conflitos.email = "Este e-mail já está cadastrado.";
    if (nomeExistente) conflitos.nomeUsuario = "Este nome de usuário já está em uso.";

    if (Object.keys(conflitos).length > 0) {
        throw new AppError(409, "Não foi possível concluir o cadastro.", conflitos);
    }

    const senhaHash = await bcrypt.hash(dados.senha, CUSTO_HASH);

    let id: number;
    try {
        id = await usuarioRepository.criar({
            nomeUsuario: dados.nomeUsuario,
            email: dados.email,
            senhaHash,
        });
    } catch (erro) {
        // Rede de segurança: dois cadastros iguais ao mesmo tempo passam pela
        // verificação acima, mas o UNIQUE do banco barra o segundo.
        if (typeof erro === "object" && erro !== null && "code" in erro && erro.code === "ER_DUP_ENTRY") {
            throw new AppError(409, "E-mail ou nome de usuário já cadastrado.");
        }
        throw erro;
    }

    const usuario = await usuarioRepository.buscarPorId(id);
    if (!usuario) {
        throw new Error("Usuário criado mas não encontrado no banco.");
    }
    return paraPublico(usuario);
}