import bcrypt from "bcrypt";
import { randomInt } from "node:crypto";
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

// Transforma qualquer texto (ex.: o começo de um e-mail) em um nome de usuário válido:
// 3 a 30 caracteres, só letras, números e "_".
// Ex.: "joao.silva" -> "joao_silva" · "li" -> "usuario_li" · "André" -> "Andre"
function sanitizarNomeUsuario(texto: string): string {
    const limpo = texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // remove acentos
        .replace(/[^a-zA-Z0-9_]+/g, "_") // qualquer outro caractere vira "_"
        .replace(/_+/g, "_")
        .replace(/^_+|_+$/g, "");

    const comTamanhoMinimo = limpo.length >= 3 ? limpo : `usuario_${limpo}`.replace(/_+$/, "");
    return comTamanhoMinimo.slice(0, 30);
}

// Garante um nome de usuário válido e que ninguém usa. Se já existir, acrescenta _2, _3...
async function gerarNomeUsuarioDisponivel(sugestao: string): Promise<string> {
    const base = sanitizarNomeUsuario(sugestao);

    if (!(await usuarioRepository.buscarPorNomeUsuario(base))) {
        return base;
    }

    // deixa espaço para o sufixo, sem passar de 30 caracteres
    const prefixo = base.slice(0, 24);
    for (let numero = 2; numero <= 99; numero++) {
        const candidato = `${prefixo}_${numero}`;
        if (!(await usuarioRepository.buscarPorNomeUsuario(candidato))) {
            return candidato;
        }
    }
    return `${prefixo}_${randomInt(1000, 100000)}`;
}

export async function cadastrar(dados: CadastroInput): Promise<UsuarioPublico> {
    // O e-mail é o que NÃO pode se repetir: aqui o cadastro é recusado
    const emailExistente = await usuarioRepository.buscarPorEmail(dados.email);
    if (emailExistente) {
        throw new AppError(409, "Não foi possível concluir o cadastro.", {
            email: "Este e-mail já está cadastrado.",
        });
    }

    // O nome de usuário nunca bloqueia o cadastro: o servidor ajusta e o usuário pode
    // trocá-lo depois em PUT /api/perfil (lá a validação continua rígida).
    const sugestao = dados.nomeUsuario || dados.email.split("@")[0] || "usuario";
    const nomeUsuario = await gerarNomeUsuarioDisponivel(sugestao);

    const senhaHash = await bcrypt.hash(dados.senha, CUSTO_HASH);

    let id: number;
    try {
        id = await usuarioRepository.criar({
            nomeUsuario,
            email: dados.email,
            senhaHash,
        });
    } catch (erro) {
        // Rede de segurança: dois cadastros iguais ao mesmo tempo passam pelas
        // verificações acima, mas o UNIQUE do banco barra o segundo.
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