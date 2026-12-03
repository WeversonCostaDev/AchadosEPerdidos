import bcrypt from "bcrypt";
import { AppError } from "../errors/AppError.js";
import * as usuarioRepository from "../repositories/usuario.repository.js";
import type { CadastroInput, LoginInput } from "../schemas/auth.schema.js";
import { paraPublico, type UsuarioPublico } from "../types/usuario.js";
import { gerarToken } from "../utils/token.js";

// Quanto maior, mais seguro (e mais lento). 10 é o padrão recomendado.
export const CUSTO_HASH = 10;


// Hash "de mentira" usado quando o e-mail não existe. Assim o bcrypt.compare roda
// mesmo assim e o tempo de resposta não revela se o e-mail está cadastrado.
const HASH_FALSO = bcrypt.hashSync("senha-que-nunca-sera-usada", CUSTO_HASH);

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

export interface ResultadoLogin {
    token: string;
    usuario: UsuarioPublico;
}

export async function entrar(dados: LoginInput): Promise<ResultadoLogin> {
    const usuario = await usuarioRepository.buscarPorEmail(dados.email);

    const senhaCorreta = await bcrypt.compare(dados.senha, usuario?.senhaHash ?? HASH_FALSO);

    // Mesma mensagem para "e-mail não existe" e "senha errada": não revela quais e-mails estão cadastrados.
    if (!usuario || !senhaCorreta) {
        throw new AppError(401, "E-mail ou senha incorretos.");
    }

    // Só avisa que a conta está bloqueada a quem provou saber a senha.
    if (usuario.status === "bloqueado") {
        throw new AppError(403, "Sua conta está bloqueada. Entre em contato com o administrador.");
    }

    return {
        token: gerarToken(usuario.id),
        usuario: paraPublico(usuario),
    };
}