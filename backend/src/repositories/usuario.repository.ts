import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/database.js";
import type { PerfilUsuario, StatusUsuario, Usuario } from "../types/usuario.js";

// Linha da tabela "usuarios" exatamente como o MySQL devolve (snake_case).
interface UsuarioRow extends RowDataPacket {
    id: number;
    nome_usuario: string;
    nome: string | null;
    sobrenome: string | null;
    telefone: string | null;
    email: string;
    senha_hash: string;
    avatar_url: string | null;
    perfil: PerfilUsuario;
    status: StatusUsuario;
    criado_em: Date;
}

// Converte snake_case (banco) para camelCase (resto da aplicação).
function mapear(linha: UsuarioRow): Usuario {
    return {
        id: linha.id,
        nomeUsuario: linha.nome_usuario,
        nome: linha.nome,
        sobrenome: linha.sobrenome,
        telefone: linha.telefone,
        email: linha.email,
        senhaHash: linha.senha_hash,
        avatarUrl: linha.avatar_url,
        perfil: linha.perfil,
        status: linha.status,
        criadoEm: linha.criado_em,
    };
}

export async function buscarPorId(id: number): Promise<Usuario | null> {
    const [linhas] = await pool.execute<UsuarioRow[]>(
        "SELECT * FROM usuarios WHERE id = ?",
        [id],
    );
    const linha = linhas[0];
    return linha ? mapear(linha) : null;
}

export async function buscarPorEmail(email: string): Promise<Usuario | null> {
    const [linhas] = await pool.execute<UsuarioRow[]>(
        "SELECT * FROM usuarios WHERE email = ?",
        [email],
    );
    const linha = linhas[0];
    return linha ? mapear(linha) : null;
}

export async function buscarPorNomeUsuario(nomeUsuario: string): Promise<Usuario | null> {
    const [linhas] = await pool.execute<UsuarioRow[]>(
        "SELECT * FROM usuarios WHERE nome_usuario = ?",
        [nomeUsuario],
    );
    const linha = linhas[0];
    return linha ? mapear(linha) : null;
}

interface NovoUsuario {
    nomeUsuario: string;
    email: string;
    senhaHash: string;
}

// Retorna o id do usuário criado.
export async function criar(dados: NovoUsuario): Promise<number> {
    const [resultado] = await pool.execute<ResultSetHeader>(
        "INSERT INTO usuarios (nome_usuario, email, senha_hash) VALUES (?, ?, ?)",
        [dados.nomeUsuario, dados.email, dados.senhaHash],
    );
    return resultado.insertId;
}

// Campos do perfil que podem ser alterados. undefined = não mexe; null = apaga o valor.
export interface DadosPerfil {
    nomeUsuario?: string | undefined;
    nome?: string | null | undefined;
    sobrenome?: string | null | undefined;
    email?: string | undefined;
    telefone?: string | null | undefined;
}

// Atualização parcial: monta o UPDATE só com os campos informados.
// Os nomes das colunas abaixo são fixos no código (nunca vêm do usuário); os valores vão como parâmetros.
export async function atualizarPerfil(id: number, dados: DadosPerfil): Promise<void> {
    const campos: [string, string | null | undefined][] = [
        ["nome_usuario", dados.nomeUsuario],
        ["nome", dados.nome],
        ["sobrenome", dados.sobrenome],
        ["email", dados.email],
        ["telefone", dados.telefone],
    ];

    const atribuicoes: string[] = [];
    const parametros: (string | number | null)[] = [];

    for (const [coluna, valor] of campos) {
        if (valor !== undefined) {
            atribuicoes.push(`${coluna} = ?`);
            parametros.push(valor);
        }
    }

    if (atribuicoes.length === 0) {
        return;
    }

    await pool.execute<ResultSetHeader>(
        `UPDATE usuarios SET ${atribuicoes.join(", ")} WHERE id = ?`,
        [...parametros, id],
    );
}

export async function atualizarSenha(id: number, senhaHash: string): Promise<void> {
    await pool.execute<ResultSetHeader>(
        "UPDATE usuarios SET senha_hash = ? WHERE id = ?",
        [senhaHash, id],
    );
}

// Passe null para remover o avatar.
export async function atualizarAvatar(id: number, avatarUrl: string | null): Promise<void> {
    await pool.execute<ResultSetHeader>(
        "UPDATE usuarios SET avatar_url = ? WHERE id = ?",
        [avatarUrl, id],
    );
}