import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/database.js";
import type { PerfilUsuario, StatusUsuario, Usuario } from "../types/usuario.js";

// Linha da tabela "usuarios" exatamente como o MySQL devolve (snake_case).
interface UsuarioRow extends RowDataPacket {
    id: number;
    nome_usuario: string;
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

export async function atualizarNomeUsuario(id: number, nomeUsuario: string): Promise<void> {
    await pool.execute<ResultSetHeader>(
        "UPDATE usuarios SET nome_usuario = ? WHERE id = ?",
        [nomeUsuario, id],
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