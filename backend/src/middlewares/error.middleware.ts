import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { AppError } from "../errors/AppError.js";

// O front exibe apenas "mensagem". Quando o erro é de um campo específico, usamos o motivo
// daquele campo como mensagem principal (ex.: "A senha deve ter no mínimo 8 caracteres.").
// "campos" continua sendo enviado completo para quem quiser mostrar um erro por campo.
function mensagemPrincipal(mensagemGeral: string, campos: Record<string, string> | undefined): string {
    const primeiroMotivo = campos ? Object.values(campos)[0] : undefined;
    return primeiroMotivo ?? mensagemGeral;
}

// Rota inexistente
export function rotaNaoEncontrada(_request: Request, response: Response) {
    response.status(404).json({ mensagem: "Rota não encontrada." });
}

// Formato padrão de erro da API:
// { "mensagem": "texto geral", "campos": { "nomeDoCampo": "mensagem do campo" } }
// ("campos" só aparece quando o erro é de validação/conflito em campos específicos)
export function tratarErros(
    erro: unknown,
    _request: Request,
    response: Response,
    _next: NextFunction,
) {
    if (erro instanceof AppError) {
        response.status(erro.status).json({
            mensagem: mensagemPrincipal(erro.message, erro.campos),
            ...(erro.campos && { campos: erro.campos }),
        });
        return;
    }

    if (erro instanceof ZodError) {
        const campos: Record<string, string> = {};
        for (const problema of erro.issues) {
            const nome = problema.path.join(".") || "corpo";
            // guarda só a primeira mensagem de cada campo
            campos[nome] ??= problema.message;
        }
        response.status(400).json({ mensagem: mensagemPrincipal("Dados inválidos.", campos), campos });
        return;
    }

    // Erros do upload de arquivo (tamanho excedido, campo com nome errado...)
    if (erro instanceof multer.MulterError) {
        if (erro.code === "LIMIT_FILE_SIZE") {
            response.status(400).json({
                mensagem: "Arquivo muito grande.",
                campos: { avatar: "A imagem deve ter no máximo 2 MB." },
            });
            return;
        }
        response.status(400).json({
            mensagem: "Erro no envio do arquivo.",
            campos: { avatar: "Envie uma única imagem no campo 'avatar'." },
        });
        return;
    }

    // JSON malformado enviado no corpo da requisição
    if (
        typeof erro === "object" &&
        erro !== null &&
        "type" in erro &&
        erro.type === "entity.parse.failed"
    ) {
        response.status(400).json({ mensagem: "JSON inválido no corpo da requisição." });
        return;
    }

    console.error("Erro não tratado:", erro);
    response.status(500).json({ mensagem: "Erro interno do servidor." });
}