import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/database.js";
import type { Relato, StatusRelato, TipoRelato } from "../types/relato.js";

interface RelatoRow extends RowDataPacket {
    id: number;
    usuario_id: number | null;
    tipo: TipoRelato;
    titulo: string;
    descricao: string;
    pagina: string | null;
    status: StatusRelato;
    resposta: string | null;
    resolvido_em: Date | null;
    criado_em: Date;
    atualizado_em: Date;
    autor_nome: string | null;
    autor_email: string | null;
}

// LEFT JOIN: o relato continua existindo mesmo se o autor for excluído.
const SELECT_RELATO = `
    SELECT r.id, r.usuario_id, r.tipo, r.titulo, r.descricao, r.pagina, r.status, r.resposta,
           r.resolvido_em, r.criado_em, r.atualizado_em,
           u.nome_usuario AS autor_nome, u.email AS autor_email
      FROM relatos r
      LEFT JOIN usuarios u ON u.id = r.usuario_id`;

function mapear(linha: RelatoRow, anexos: string[]): Relato {
    const temAutor = linha.usuario_id !== null && linha.autor_nome !== null;
    return {
        id: linha.id,
        tipo: linha.tipo,
        titulo: linha.titulo,
        descricao: linha.descricao,
        pagina: linha.pagina,
        status: linha.status,
        resposta: linha.resposta,
        resolvidoEm: linha.resolvido_em,
        criadoEm: linha.criado_em,
        atualizadoEm: linha.atualizado_em,
        anexos,
        autor: temAutor
            ? { id: linha.usuario_id as number, nomeUsuario: linha.autor_nome as string, email: linha.autor_email ?? "" }
            : null,
    };
}

// Busca os anexos de vários relatos de uma vez (evita uma consulta por relato)
async function buscarAnexos(relatoIds: number[]): Promise<Map<number, string[]>> {
    const mapa = new Map<number, string[]>();
    if (relatoIds.length === 0) {
        return mapa;
    }

    const [linhas] = await pool.query<(RowDataPacket & { relato_id: number; arquivo_url: string })[]>(
        "SELECT relato_id, arquivo_url FROM relato_anexos WHERE relato_id IN (?) ORDER BY id",
        [relatoIds],
    );
    for (const linha of linhas) {
        const lista = mapa.get(linha.relato_id) ?? [];
        lista.push(linha.arquivo_url);
        mapa.set(linha.relato_id, lista);
    }
    return mapa;
}

interface NovoRelato {
    usuarioId: number;
    tipo: TipoRelato;
    titulo: string;
    descricao: string;
    pagina: string | undefined;
}

// Grava o relato e seus anexos em uma transação: ou grava tudo, ou nada.
export async function criar(dados: NovoRelato, anexos: string[]): Promise<number> {
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();

        const [resultado] = await conexao.execute<ResultSetHeader>(
            "INSERT INTO relatos (usuario_id, tipo, titulo, descricao, pagina) VALUES (?, ?, ?, ?, ?)",
            [dados.usuarioId, dados.tipo, dados.titulo, dados.descricao, dados.pagina ?? null],
        );
        const relatoId = resultado.insertId;

        if (anexos.length > 0) {
            await conexao.query("INSERT INTO relato_anexos (relato_id, arquivo_url) VALUES ?", [
                anexos.map((url) => [relatoId, url]),
            ]);
        }

        await conexao.commit();
        return relatoId;
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
}

export async function buscarPorId(id: number): Promise<Relato | null> {
    const [linhas] = await pool.execute<RelatoRow[]>(`${SELECT_RELATO} WHERE r.id = ?`, [id]);
    const linha = linhas[0];
    if (!linha) {
        return null;
    }
    const anexos = await buscarAnexos([linha.id]);
    return mapear(linha, anexos.get(linha.id) ?? []);
}

export interface FiltroRelatos {
    status?: StatusRelato | undefined;
    tipo?: TipoRelato | undefined;
    usuarioId?: number | undefined;
    limite: number;
    deslocamento: number;
}

export async function listar(filtro: FiltroRelatos): Promise<{ itens: Relato[]; total: number }> {
    const condicoes: string[] = [];
    const parametros: (string | number)[] = [];

    if (filtro.status) {
        condicoes.push("r.status = ?");
        parametros.push(filtro.status);
    }
    if (filtro.tipo) {
        condicoes.push("r.tipo = ?");
        parametros.push(filtro.tipo);
    }
    if (filtro.usuarioId !== undefined) {
        condicoes.push("r.usuario_id = ?");
        parametros.push(filtro.usuarioId);
    }

    const where = condicoes.length > 0 ? `WHERE ${condicoes.join(" AND ")}` : "";

    const [linhas] = await pool.query<RelatoRow[]>(
        `${SELECT_RELATO} ${where} ORDER BY r.criado_em DESC, r.id DESC LIMIT ? OFFSET ?`,
        [...parametros, filtro.limite, filtro.deslocamento],
    );
    const [contagem] = await pool.query<(RowDataPacket & { total: number })[]>(
        `SELECT COUNT(*) AS total FROM relatos r ${where}`,
        parametros,
    );

    const anexos = await buscarAnexos(linhas.map((linha) => linha.id));
    return {
        itens: linhas.map((linha) => mapear(linha, anexos.get(linha.id) ?? [])),
        total: Number(contagem[0]?.total ?? 0),
    };
}

interface AtualizacaoRelato {
    status: StatusRelato;
    resposta: string | undefined;
    resolvidoPor: number;
}

export async function atualizar(id: number, dados: AtualizacaoRelato): Promise<void> {
    const resolvido = dados.status === "resolvido";
    // Quando resolvido, registra quem e quando; ao reabrir, limpa esses campos.
    // (fragmento fixo escolhido pelo código, nunca vindo do usuário)
    const resolvidoEm = resolvido ? "NOW()" : "NULL";

    await pool.execute<ResultSetHeader>(
        `UPDATE relatos
            SET status = ?,
                resposta = COALESCE(?, resposta),
                resolvido_por = ?,
                resolvido_em = ${resolvidoEm}
          WHERE id = ?`,
        [dados.status, dados.resposta ?? null, resolvido ? dados.resolvidoPor : null, id],
    );
}

export interface ResumoRelatos {
    abertos: number;
    emAndamento: number;
    resolvidos: number;
}

export async function resumir(): Promise<ResumoRelatos> {
    const [linhas] = await pool.query<(RowDataPacket & { status: StatusRelato; total: number })[]>(
        "SELECT status, COUNT(*) AS total FROM relatos GROUP BY status",
    );
    const resumo: ResumoRelatos = { abertos: 0, emAndamento: 0, resolvidos: 0 };
    for (const linha of linhas) {
        if (linha.status === "aberto") resumo.abertos = Number(linha.total);
        if (linha.status === "em_andamento") resumo.emAndamento = Number(linha.total);
        if (linha.status === "resolvido") resumo.resolvidos = Number(linha.total);
    }
    return resumo;
}
