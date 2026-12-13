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
export interface FiltroUsuarios {
    busca?: string | undefined;
    status?: StatusUsuario | undefined;
    perfil?: PerfilUsuario | undefined;
    limite: number;
    deslocamento: number;
}

// Escapa % e _ para que a busca trate esses caracteres como texto comum
function escaparLike(texto: string): string {
    return texto.replace(/[\\%_]/g, "\\$&");
}

// Listagem paginada com filtros opcionais.
// Usa pool.query (e não execute) porque LIMIT/OFFSET não funcionam bem como parâmetro de
// prepared statement no MySQL 8. Os valores continuam sendo escapados pelo driver.
export async function listar(filtro: FiltroUsuarios): Promise<{ itens: Usuario[]; total: number }> {
    const condicoes: string[] = [];
    const parametros: (string | number)[] = [];

    if (filtro.busca) {
        const termo = `%${escaparLike(filtro.busca)}%`;
        condicoes.push("(nome_usuario LIKE ? OR email LIKE ? OR nome LIKE ? OR sobrenome LIKE ?)");
        parametros.push(termo, termo, termo, termo);
    }
    if (filtro.status) {
        condicoes.push("status = ?");
        parametros.push(filtro.status);
    }
    if (filtro.perfil) {
        condicoes.push("perfil = ?");
        parametros.push(filtro.perfil);
    }

    const where = condicoes.length > 0 ? `WHERE ${condicoes.join(" AND ")}` : "";

    const [linhas] = await pool.query<UsuarioRow[]>(
        `SELECT * FROM usuarios ${where} ORDER BY criado_em DESC, id DESC LIMIT ? OFFSET ?`,
        [...parametros, filtro.limite, filtro.deslocamento],
    );
    const [contagem] = await pool.query<(RowDataPacket & { total: number })[]>(
        `SELECT COUNT(*) AS total FROM usuarios ${where}`,
        parametros,
    );

    return { itens: linhas.map(mapear), total: Number(contagem[0]?.total ?? 0) };
}

export async function atualizarStatus(id: number, status: StatusUsuario): Promise<void> {
    await pool.execute<ResultSetHeader>(
        "UPDATE usuarios SET status = ? WHERE id = ?",
        [status, id],
    );
}

export async function excluir(id: number): Promise<void> {
    await pool.execute<ResultSetHeader>("DELETE FROM usuarios WHERE id = ?", [id]);
}

export interface ResumoUsuarios {
    total: number;
    ativos: number;
    bloqueados: number;
    admins: number;
}

export async function resumir(): Promise<ResumoUsuarios> {
    const [linhas] = await pool.query<
        (RowDataPacket & { total: number; ativos: string | null; bloqueados: string | null; admins: string | null })[]
    >(
        `SELECT COUNT(*) AS total,
                SUM(status = 'ativo') AS ativos,
                SUM(status = 'bloqueado') AS bloqueados,
                SUM(perfil = 'admin') AS admins
           FROM usuarios`,
    );
    const linha = linhas[0];
    return {
        total: Number(linha?.total ?? 0),
        ativos: Number(linha?.ativos ?? 0),
        bloqueados: Number(linha?.bloqueados ?? 0),
        admins: Number(linha?.admins ?? 0),
    };
}

// Define se a conta é comum ou admin. Usado pelo script de seed do administrador.
export async function definirPerfil(id: number, perfil: PerfilUsuario): Promise<void> {
    await pool.execute<ResultSetHeader>(
        "UPDATE usuarios SET perfil = ? WHERE id = ?",
        [perfil, id],
    );
}
