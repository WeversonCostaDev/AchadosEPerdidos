import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ExtensaoImagem } from "./avatar.js";

// backend/uploads/relatos (imagens anexadas aos relatos de problemas)
export const PASTA_ANEXOS = fileURLToPath(new URL("../../uploads/relatos", import.meta.url));

// Endereço público das imagens. Fica sob /api para o proxy do Vite já cobrir.
export const URL_ANEXOS = "/api/uploads/relatos";

// Salva com nome aleatório gerado por nós (UUID) e devolve o endereço público do arquivo.
// O nome impossível de adivinhar é o que impede que outras pessoas encontrem a imagem.
export async function salvarArquivoAnexo(buffer: Buffer, extensao: ExtensaoImagem): Promise<string> {
    await mkdir(PASTA_ANEXOS, { recursive: true });
    const nomeArquivo = `${randomUUID()}.${extensao}`;
    await writeFile(path.join(PASTA_ANEXOS, nomeArquivo), buffer);
    return `${URL_ANEXOS}/${nomeArquivo}`;
}

// Apaga um arquivo a partir do endereço público. Ignora endereços que não sejam nossos
// e arquivos que já não existem.
export async function removerArquivoAnexo(url: string): Promise<void> {
    if (!url.startsWith(`${URL_ANEXOS}/`)) {
        return;
    }
    // basename impede qualquer tentativa de sair da pasta (ex.: ../../.env)
    const nomeArquivo = path.basename(url);
    try {
        await unlink(path.join(PASTA_ANEXOS, nomeArquivo));
    } catch (erro) {
        if (typeof erro === "object" && erro !== null && "code" in erro && erro.code === "ENOENT") {
            return;
        }
        throw erro;
    }
}

export async function removerArquivosAnexos(urls: string[]): Promise<void> {
    await Promise.all(urls.map((url) => removerArquivoAnexo(url)));
}
