import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// backend/uploads/avatars (independe de onde o comando "npm run dev" foi executado)
export const PASTA_AVATARES = fileURLToPath(new URL("../../uploads/avatars", import.meta.url));

// Endereço público das imagens. Fica sob /api para o proxy do Vite já cobrir.
export const URL_AVATARES = "/api/uploads/avatars";

export type ExtensaoImagem = "jpg" | "png" | "webp";

// Descobre o tipo REAL da imagem pelos primeiros bytes ("magic bytes").
// Não confiamos no nome nem no Content-Type enviados pelo cliente, pois são falsificáveis.
export function detectarTipoImagem(buffer: Buffer): ExtensaoImagem | null {
    if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
        return "jpg";
    }
    if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
        return "png";
    }
    if (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
    ) {
        return "webp";
    }
    return null;
}

// Salva com nome aleatório gerado por nós (nunca usa o nome enviado pelo usuário).
// Retorna só o nome do arquivo.
export async function salvarArquivoAvatar(buffer: Buffer, extensao: ExtensaoImagem): Promise<string> {
    await mkdir(PASTA_AVATARES, { recursive: true });
    const nomeArquivo = `${randomUUID()}.${extensao}`;
    await writeFile(path.join(PASTA_AVATARES, nomeArquivo), buffer);
    return nomeArquivo;
}

// Apaga o arquivo físico a partir da avatarUrl guardada no banco.
// Ignora URLs que não sejam nossas e arquivos que já não existem.
export async function removerArquivoAvatar(avatarUrl: string | null): Promise<void> {
    if (!avatarUrl || !avatarUrl.startsWith(`${URL_AVATARES}/`)) {
        return;
    }
    // basename impede qualquer tentativa de sair da pasta (ex.: ../../.env)
    const nomeArquivo = path.basename(avatarUrl);
    try {
        await unlink(path.join(PASTA_AVATARES, nomeArquivo));
    } catch (erro) {
        if (typeof erro === "object" && erro !== null && "code" in erro && erro.code === "ENOENT") {
            return;
        }
        throw erro;
    }
}