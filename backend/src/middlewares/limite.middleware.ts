import type { Request } from "express";
import { rateLimit } from "express-rate-limit";

// A biblioteca guarda os dados do limite em request.rateLimit, mas não os tipa
type RequisicaoComLimite = Request & { rateLimit?: { resetTime?: Date } };

// Para testes ou desenvolvimento, RATE_LIMIT_DESATIVADO=true no .env desliga todos os limites.
function limitesDesativados(): boolean {
    return process.env.RATE_LIMIT_DESATIVADO === "true";
}

interface OpcoesLimitador {
    janelaMinutos: number;
    maximo: number;
    // Frase exibida ao usuário quando o limite é atingido (ex.: "Muitas tentativas de login.")
    motivo: string;
    // true = só conta respostas de erro (4xx/5xx); acertos não gastam o limite
    apenasFalhas?: boolean;
    // Por padrão o limite é por endereço IP; use isto para limitar por outra chave (ex.: usuário)
    chave?: (request: Request) => string;
}

// Cria um limitador de requisições. Ao estourar o limite, responde 429 no formato padrão da API.
export function criarLimitador(opcoes: OpcoesLimitador) {
    return rateLimit({
        windowMs: opcoes.janelaMinutos * 60 * 1000,
        limit: opcoes.maximo,
        standardHeaders: true, // envia RateLimit-Limit / RateLimit-Remaining / RateLimit-Reset
        legacyHeaders: false,
        skipSuccessfulRequests: opcoes.apenasFalhas ?? false,
        skip: () => limitesDesativados(),
        ...(opcoes.chave && { keyGenerator: opcoes.chave }),
        handler: (request, response) => {
            const liberaEm = (request as RequisicaoComLimite).rateLimit?.resetTime?.getTime() ?? Date.now();
            const minutos = Math.max(1, Math.ceil((liberaEm - Date.now()) / 60000));
            response.status(429).json({
                mensagem: `${opcoes.motivo} Tente novamente em ${minutos} ${minutos === 1 ? "minuto" : "minutos"}.`,
            });
        },
    });
}

// Rotas protegidas por login limitam por usuário (e não por IP, que pode ser compartilhado)
function porUsuario(request: Request): string {
    return `usuario:${request.usuario?.id ?? "anonimo"}`;
}

// Login: 10 erros a cada 15 minutos por IP (logins corretos não contam)
export const limitarLogin = criarLimitador({
    janelaMinutos: 15,
    maximo: 10,
    apenasFalhas: true,
    motivo: "Muitas tentativas de login.",
});

// Cadastro: 30 por hora por IP (evita criação em massa de contas)
export const limitarCadastro = criarLimitador({
    janelaMinutos: 60,
    maximo: 30,
    motivo: "Muitas tentativas de cadastro.",
});

// Troca de senha: 10 erros a cada 15 minutos por usuário (protege contra adivinhar a senha atual)
export const limitarTrocaSenha = criarLimitador({
    janelaMinutos: 15,
    maximo: 10,
    apenasFalhas: true,
    motivo: "Muitas tentativas de troca de senha.",
    chave: porUsuario,
});

// Relatos: 10 por hora por usuário (evita spam para o administrador)
export const limitarRelatos = criarLimitador({
    janelaMinutos: 60,
    maximo: 10,
    motivo: "Você enviou muitos relatos em pouco tempo.",
    chave: porUsuario,
});

// Anúncios: 20 por hora por usuário (evita spam no feed)
export const limitarAnuncios = criarLimitador({
    janelaMinutos: 60,
    maximo: 20,
    motivo: "Você publicou muitos anúncios em pouco tempo.",
    chave: porUsuario,
});
