import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ExtensaoImagem } from "./avatar.js";

// backend/uploads/anuncios (fotos dos anúncios de achados e perdidos)
export const PASTA_FOTOS = fileURLToPath(new URL("../../uploads/anuncios", import.meta.url));

// Endereço público das fotos. Fica sob /api para o proxy do Vite já cobrir.
export const URL_FOTOS = "/api/uploads/anuncios";

// Salva com nome aleatório gerado por nós (UUID) e devolve o endereço público do arquivo.
export async function salvarFoto(buffer: Buffer, extensao: ExtensaoImagem): Promise<string> {
    await mkdir(PASTA_FOTOS, { recursive: true });
    const nomeArquivo = `${randomUUID()}.${extensao}`;
    await writeFile(path.join(PASTA_FOTOS, nomeArquivo), buffer);
    return `${URL_FOTOS}/${nomeArquivo}`;
}

// Apaga um arquivo a partir do endereço público. Ignora endereços que não sejam nossos
// e arquivos que já não existem.
async function removerFoto(url: string): Promise<void> {
    if (!url.startsWith(`${URL_FOTOS}/`)) {
        return;
    }
    // basename impede qualquer tentativa de sair da pasta (ex.: ../../.env)
    const nomeArquivo = path.basename(url);
    try {
        await unlink(path.join(PASTA_FOTOS, nomeArquivo));
    } catch (erro) {
        if (typeof erro === "object" && erro !== null && "code" in erro && erro.code === "ENOENT") {
            return;
        }
        throw erro;
    }
}

export async function removerFotos(urls: string[]): Promise<void> {
    await Promise.all(urls.map((url) => removerFoto(url)));
}