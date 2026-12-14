import type { RequestHandler } from "express";
import multer from "multer";
import { AppError } from "../errors/AppError.js";

export const TAMANHO_MAXIMO_AVATAR = 2 * 1024 * 1024; // 2 MB
export const TAMANHO_MAXIMO_ANEXO = 5 * 1024 * 1024; // 5 MB por imagem
export const MAXIMO_ANEXOS = 3;

// Transforma os erros do multer em mensagens claras, já com o nome do campo e os limites da rota.
function traduzirErroUpload(erro: unknown, campo: string, limiteBytes: number, maximoArquivos: number): unknown {
    const limiteMB = limiteBytes / (1024 * 1024);
    const quantidade = maximoArquivos === 1 ? "um único arquivo" : `no máximo ${maximoArquivos} arquivos`;

    if (erro instanceof multer.MulterError) {
        switch (erro.code) {
            case "LIMIT_FILE_SIZE":
                return new AppError(400, "Arquivo muito grande.", {
                    [campo]: `Cada imagem deve ter no máximo ${limiteMB} MB.`,
                });
            case "LIMIT_FILE_COUNT":
                return new AppError(400, "Arquivos demais.", {
                    [campo]: `Envie ${quantidade}.`,
                });
            case "LIMIT_UNEXPECTED_FILE": {
                // Campo certo (mas passou da quantidade) ou campo com nome errado
                const recebido = (erro.field ?? "").slice(0, 50);
                if (recebido === campo) {
                    return new AppError(400, "Arquivos demais.", { [campo]: `Envie ${quantidade}.` });
                }
                const detalhe = recebido ? ` (o campo recebido foi '${recebido}')` : "";
                return new AppError(400, "Campo de arquivo incorreto.", {
                    [campo]: `Envie a imagem em um campo chamado exatamente '${campo}'${detalhe}.`,
                });
            }
            default:
                return new AppError(400, "Erro no envio do arquivo.", {
                    [campo]: "Não foi possível processar o arquivo enviado.",
                });
        }
    }

    // Erros do leitor de multipart (ex.: Content-Type sem boundary)
    if (erro instanceof Error && /multipart|boundary|unexpected end of form/i.test(erro.message)) {
        return new AppError(400, "Requisição multipart inválida.", {
            [campo]: "Envie como multipart/form-data e não defina o Content-Type manualmente.",
        });
    }

    return erro;
}

function protegerUpload(
    middleware: RequestHandler,
    campo: string,
    limiteBytes: number,
    maximoArquivos: number,
): RequestHandler {
    return (request, response, next) => {
        middleware(request, response, (erro?: unknown) => {
            if (erro) {
                next(traduzirErroUpload(erro, campo, limiteBytes, maximoArquivos));
            } else {
                next();
            }
        });
    };
}

// Mantém o arquivo em memória: só gravamos em disco depois de validar os bytes da imagem.
const uploadAvatar = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: TAMANHO_MAXIMO_AVATAR, files: 1 },
});

const uploadAnexos = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: TAMANHO_MAXIMO_ANEXO, files: MAXIMO_ANEXOS },
});

// Campo "avatar" (1 arquivo, até 2 MB)
export const receberAvatar = protegerUpload(uploadAvatar.single("avatar"), "avatar", TAMANHO_MAXIMO_AVATAR, 1);

// Campo "anexos" (até 3 arquivos, até 5 MB cada)
export const receberAnexos = protegerUpload(
    uploadAnexos.array("anexos", MAXIMO_ANEXOS),
    "anexos",
    TAMANHO_MAXIMO_ANEXO,
    MAXIMO_ANEXOS,
);

// Campo "imagens" dos anúncios (até 3 arquivos, até 5 MB cada)
export const receberImagensAnuncio = protegerUpload(
    uploadAnexos.array("imagens", MAXIMO_ANEXOS),
    "imagens",
    TAMANHO_MAXIMO_ANEXO,
    MAXIMO_ANEXOS,
);