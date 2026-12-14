import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/database.js";
import type { Anuncio, CategoriaAnuncio, StatusAnuncio, TipoAnuncio } from "../types/anuncio.js";

interface AnuncioRow extends RowDataPacket {
    id: number;
    usuario_id: number;
    tipo: TipoAnuncio;
    titulo: string;
    categoria: CategoriaAnuncio;
    descricao: string;
    local: string;
    data_ocorrencia: string;
    status: StatusAnuncio;
    criado_em: Date;
    atualizado_em: Date;
    autor_nome_usuario: string;
    autor_nome: string | null;
    autor_sobrenome: string | null;
    autor_avatar_url: string | null;
}

// DATE_FORMAT devolve a data como texto (AAAA-MM-DD), evitando problemas de fuso horário
const SELECT_ANUNCIO = `
    SELECT a.id, a.usuario_id, a.tipo, a.titulo, a.categoria, a.descricao, a.local,
           DATE_FORMAT(a.data_ocorrencia, '%Y-%m-%d') AS data_ocorrencia, a.status,
           a.criado_em, a.atualizado_em,
           u.nome_usuario AS autor_nome_usuario, u.nome AS autor_nome,
           u.sobrenome AS autor_sobrenome, u.avatar_url AS autor_avatar_url
      FROM anuncios a
      JOIN usuarios u ON u.id = a.usuario_id`;

function mapear(linha: AnuncioRow, imagens: string[]): Anuncio {
    // Nome que o feed mostra: "Nome Sobrenome" ou, se não houver, o nome de usuário
    const nomeCompleto = [linha.autor_nome, linha.autor_sobrenome].filter(Boolean).join(" ");
    return {
        id: linha.id,
        tipo: linha.tipo,
        titulo: linha.titulo,
        categoria: linha.categoria,
        descricao: linha.descricao,
        local: linha.local,
        data: linha.data_ocorrencia,
        status: linha.status,
        criadoEm: linha.criado_em,
        atualizadoEm: linha.atualizado_em,
        imagens,
        autor: {
            id: linha.usuario_id,
            nomeExibicao: nomeCompleto || linha.autor_nome_usuario,
            avatarUrl: linha.autor_avatar_url,
        },
    };
}

// Busca as fotos de vários anúncios de uma vez (evita uma consulta por anúncio)
async function buscarImagens(anuncioIds: number[]): Promise<Map<number, string[]>> {
    const mapa = new Map<number, string[]>();
    if (anuncioIds.length === 0) {
        return mapa;
    }

    const [linhas] = await pool.query<(RowDataPacket & { anuncio_id: number; arquivo_url: string })[]>(
        "SELECT anuncio_id, arquivo_url FROM anuncio_imagens WHERE anuncio_id IN (?) ORDER BY id",
        [anuncioIds],
    );
    for (const linha of linhas) {
        const lista = mapa.get(linha.anuncio_id) ?? [];
        lista.push(linha.arquivo_url);
        mapa.set(linha.anuncio_id, lista);
    }
    return mapa;
}

interface NovoAnuncio {
    usuarioId: number;
    tipo: TipoAnuncio;
    titulo: string;
    categoria: CategoriaAnuncio;
    descricao: string;
    local: string;
    data: string;
}

// Grava o anúncio e suas fotos em uma transação: ou grava tudo, ou nada.
export async function criar(dados: NovoAnuncio, imagens: string[]): Promise<number> {
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();

        const [resultado] = await conexao.execute<ResultSetHeader>(
            `INSERT INTO anuncios (usuario_id, tipo, titulo, categoria, descricao, local, data_ocorrencia)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [dados.usuarioId, dados.tipo, dados.titulo, dados.categoria, dados.descricao, dados.local, dados.data],
        );
        const anuncioId = resultado.insertId;

        if (imagens.length > 0) {
            await conexao.query("INSERT INTO anuncio_imagens (anuncio_id, arquivo_url) VALUES ?", [
                imagens.map((url) => [anuncioId, url]),
            ]);
        }

        await conexao.commit();
        return anuncioId;
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
}

export async function buscarPorId(id: number): Promise<Anuncio | null> {
    const [linhas] = await pool.execute<AnuncioRow[]>(`${SELECT_ANUNCIO} WHERE a.id = ?`, [id]);
    const linha = linhas[0];
    if (!linha) {
        return null;
    }
    const imagens = await buscarImagens([linha.id]);
    return mapear(linha, imagens.get(linha.id) ?? []);
}

export interface FiltroAnuncios {
    tipo?: TipoAnuncio | undefined;
    categoria?: CategoriaAnuncio | undefined;
    status?: StatusAnuncio | undefined;
    usuarioId?: number | undefined;
    apenasUsuariosAtivos?: boolean | undefined;
    busca?: string | undefined;
    limite: number;
    deslocamento: number;
}

// Escapa % e _ para que a busca trate esses caracteres como texto comum
function escaparLike(texto: string): string {
    return texto.replace(/[\\%_]/g, "\\$&");
}

// Lista anúncios do mais recente para o mais antigo com filtros opcionais.
// Usa pool.query (e não execute) porque LIMIT/OFFSET não funcionam bem como parâmetro de
// prepared statement no MySQL 8. Os valores continuam sendo escapados pelo driver.
export async function listar(filtro: FiltroAnuncios): Promise<{ itens: Anuncio[]; total: number }> {
    const condicoes: string[] = [];
    const parametros: (string | number)[] = [];

    if (filtro.status) {
        condicoes.push("a.status = ?");
        parametros.push(filtro.status);
    }
    if (filtro.apenasUsuariosAtivos) {
        condicoes.push("u.status = 'ativo'");
    }
    if (filtro.usuarioId !== undefined) {
        condicoes.push("a.usuario_id = ?");
        parametros.push(filtro.usuarioId);
    }
    if (filtro.tipo) {
        condicoes.push("a.tipo = ?");
        parametros.push(filtro.tipo);
    }
    if (filtro.categoria) {
        condicoes.push("a.categoria = ?");
        parametros.push(filtro.categoria);
    }
    if (filtro.busca) {
        const termo = `%${escaparLike(filtro.busca)}%`;
        condicoes.push("(a.titulo LIKE ? OR a.descricao LIKE ? OR a.local LIKE ?)");
        parametros.push(termo, termo, termo);
    }

    const where = condicoes.length > 0 ? `WHERE ${condicoes.join(" AND ")}` : "";

    const [linhas] = await pool.query<AnuncioRow[]>(
        `${SELECT_ANUNCIO} ${where} ORDER BY a.criado_em DESC, a.id DESC LIMIT ? OFFSET ?`,
        [...parametros, filtro.limite, filtro.deslocamento],
    );
    const [contagem] = await pool.query<(RowDataPacket & { total: number })[]>(
        `SELECT COUNT(*) AS total FROM anuncios a JOIN usuarios u ON u.id = a.usuario_id ${where}`,
        parametros,
    );

    const imagens = await buscarImagens(linhas.map((linha) => linha.id));
    return {
        itens: linhas.map((linha) => mapear(linha, imagens.get(linha.id) ?? [])),
        total: Number(contagem[0]?.total ?? 0),
    };
}

export interface CamposAtualizacaoAnuncio {
    tipo?: TipoAnuncio | undefined;
    titulo?: string | undefined;
    categoria?: CategoriaAnuncio | undefined;
    descricao?: string | undefined;
    local?: string | undefined;
    data?: string | undefined;
    status?: StatusAnuncio | undefined;
}

// Atualiza dados e/ou fotos do anúncio em uma única transação: ou aplica tudo, ou nada.
export async function atualizar(
    id: number,
    campos: CamposAtualizacaoAnuncio,
    imagensRemover: string[],
    novasImagens: string[],
): Promise<void> {
    const conexao = await pool.getConnection();
    try {
        await conexao.beginTransaction();

        const atribuicoes: string[] = [];
        const parametros: (string | number)[] = [];

        if (campos.tipo !== undefined) {
            atribuicoes.push("tipo = ?");
            parametros.push(campos.tipo);
        }
        if (campos.titulo !== undefined) {
            atribuicoes.push("titulo = ?");
            parametros.push(campos.titulo);
        }
        if (campos.categoria !== undefined) {
            atribuicoes.push("categoria = ?");
            parametros.push(campos.categoria);
        }
        if (campos.descricao !== undefined) {
            atribuicoes.push("descricao = ?");
            parametros.push(campos.descricao);
        }
        if (campos.local !== undefined) {
            atribuicoes.push("local = ?");
            parametros.push(campos.local);
        }
        if (campos.data !== undefined) {
            atribuicoes.push("data_ocorrencia = ?");
            parametros.push(campos.data);
        }
        if (campos.status !== undefined) {
            atribuicoes.push("status = ?");
            parametros.push(campos.status);
        }

        if (atribuicoes.length > 0) {
            await conexao.execute<ResultSetHeader>(
                `UPDATE anuncios SET ${atribuicoes.join(", ")} WHERE id = ?`,
                [...parametros, id],
            );
        } else if (imagensRemover.length > 0 || novasImagens.length > 0) {
            await conexao.execute<ResultSetHeader>(
                "UPDATE anuncios SET atualizado_em = CURRENT_TIMESTAMP WHERE id = ?",
                [id],
            );
        }

        if (imagensRemover.length > 0) {
            await conexao.query(
                "DELETE FROM anuncio_imagens WHERE anuncio_id = ? AND arquivo_url IN (?)",
                [id, imagensRemover],
            );
        }

        if (novasImagens.length > 0) {
            await conexao.query("INSERT INTO anuncio_imagens (anuncio_id, arquivo_url) VALUES ?", [
                novasImagens.map((url) => [id, url]),
            ]);
        }

        await conexao.commit();
    } catch (erro) {
        await conexao.rollback();
        throw erro;
    } finally {
        conexao.release();
    }
}

export async function atualizarStatus(id: number, status: StatusAnuncio): Promise<void> {
    await pool.execute<ResultSetHeader>("UPDATE anuncios SET status = ? WHERE id = ?", [status, id]);
}

// As fotos na tabela anuncio_imagens saem em cascata (ON DELETE CASCADE).
export async function excluir(id: number): Promise<void> {
    await pool.execute<ResultSetHeader>("DELETE FROM anuncios WHERE id = ?", [id]);
}

// Endereços de todas as fotos dos anúncios de um usuário (usado ao excluir a conta,
// para apagar também os arquivos do disco)
export async function listarImagensDoUsuario(usuarioId: number): Promise<string[]> {
    const [linhas] = await pool.execute<(RowDataPacket & { arquivo_url: string })[]>(
        `SELECT i.arquivo_url
           FROM anuncio_imagens i
           JOIN anuncios a ON a.id = i.anuncio_id
          WHERE a.usuario_id = ?`,
        [usuarioId],
    );
    return linhas.map((linha) => linha.arquivo_url);
}

export interface ResumoAnuncios {
    total: number;
    ativos: number;
    resolvidos: number;
    perdidos: number;
    encontrados: number;
}

export async function resumir(): Promise<ResumoAnuncios> {
    const [linhas] = await pool.query<
        (RowDataPacket & {
            total: number;
            ativos: number | null;
            resolvidos: number | null;
            perdidos: number | null;
            encontrados: number | null;
        })[]
    >(
        `SELECT COUNT(*) AS total,
                SUM(status = 'ativo') AS ativos,
                SUM(status = 'resolvido') AS resolvidos,
                SUM(tipo = 'perdido') AS perdidos,
                SUM(tipo = 'encontrado') AS encontrados
           FROM anuncios`,
    );
    const linha = linhas[0];
    return {
        total: Number(linha?.total ?? 0),
        ativos: Number(linha?.ativos ?? 0),
        resolvidos: Number(linha?.resolvidos ?? 0),
        perdidos: Number(linha?.perdidos ?? 0),
        encontrados: Number(linha?.encontrados ?? 0),
    };
}
