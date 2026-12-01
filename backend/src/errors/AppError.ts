// Erros esperados. Em middlewares vai acontecer a conversão para uma resposta HTTP adequada.
export class AppError extends Error {
    readonly status: number;
    readonly campos: Record<string, string> | undefined;

    constructor(status: number, mensagem: string, campos?: Record<string, string>) {
        super(mensagem);
        this.status = status;
        this.campos = campos;
    }
}