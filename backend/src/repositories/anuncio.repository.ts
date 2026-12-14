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
    autor_nome_usuario: string;
    autor_nome: string | null;
    autor_sobrenome: string | null;
    autor_avatar_url: string | null;
}

// DATE_FORMAT devolve a data como texto (AAAA-MM-DD), evitando problemas de fuso horário
const SELECT_ANUNCIO = `
    SELECT a.id, a.usuario_id, a.tipo, a.titulo, a.categoria, a.descricao, a.local,
           DATE_FORMAT(a.data_ocorrencia, '%Y-%m-%d') AS data_ocorrencia, a.status, a.criado_em,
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
    busca?: string | undefined;
    limite: number;
    deslocamento: number;
}

// Escapa % e _ para que a busca trate esses caracteres como texto comum
function escaparLike(texto: string): string {
    return texto.replace(/[\\%_]/g, "\\$&");
}

// Lista só anúncios ativos, do mais recente para o mais antigo.
// Usa pool.query (e não execute) porque LIMIT/OFFSET não funcionam bem como parâmetro de
// prepared statement no MySQL 8. Os valores continuam sendo escapados pelo driver.
export async function listar(filtro: FiltroAnuncios): Promise<{ itens: Anuncio[]; total: number }> {
    const condicoes: string[] = ["a.status = 'ativo'"];
    const parametros: (string | number)[] = [];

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

    const where = `WHERE ${condicoes.join(" AND ")}`;

    const [linhas] = await pool.query<AnuncioRow[]>(
        `${SELECT_ANUNCIO} ${where} ORDER BY a.criado_em DESC, a.id DESC LIMIT ? OFFSET ?`,
        [...parametros, filtro.limite, filtro.deslocamento],
    );
    const [contagem] = await pool.query<(RowDataPacket & { total: number })[]>(
        `SELECT COUNT(*) AS total FROM anuncios a ${where}`,
        parametros,
    );

    const imagens = await buscarImagens(linhas.map((linha) => linha.id));
    return {
        itens: linhas.map((linha) => mapear(linha, imagens.get(linha.id) ?? [])),
        total: Number(contagem[0]?.total ?? 0),
    };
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