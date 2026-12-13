// Cria (ou promove) o administrador inicial da plataforma.
//
// Uso:  npm run seed:admin
//
// Lê do .env:
//   ADMIN_EMAIL          (obrigatório)
//   ADMIN_SENHA          (obrigatório apenas se a conta ainda não existir)
//   ADMIN_NOME_USUARIO   (opcional; padrão "admin")
//
// É seguro rodar mais de uma vez:
//   - e-mail novo      -> cria a conta já como administrador
//   - e-mail existente -> promove a conta a administrador e a reativa (a senha NÃO é alterada)
import { pool } from "../config/database.js";
import * as usuarioRepository from "../repositories/usuario.repository.js";
import { emailSchema, senhaSchema } from "../schemas/auth.schema.js";
import * as authService from "../services/auth.service.js";

function sair(mensagem: string): never {
    console.error(`\n${mensagem}\n`);
    process.exitCode = 1;
    throw new Error("encerrado");
}

async function principal() {
    const emailBruto = process.env.ADMIN_EMAIL;
    if (!emailBruto) {
        sair(
            "Defina ADMIN_EMAIL (e ADMIN_SENHA, se a conta ainda não existir) no arquivo .env e rode de novo.\n" +
                "Exemplo:\n  ADMIN_EMAIL=admin@email.com\n  ADMIN_SENHA=SenhaForte123\n  ADMIN_NOME_USUARIO=admin",
        );
    }

    const email = emailSchema.safeParse(emailBruto);
    if (!email.success) {
        sair(`ADMIN_EMAIL inválido: ${email.error.issues[0]?.message ?? "formato incorreto."}`);
    }

    const existente = await usuarioRepository.buscarPorEmail(email.data);

    if (existente) {
        await usuarioRepository.definirPerfil(existente.id, "admin");
        await usuarioRepository.atualizarStatus(existente.id, "ativo");
        console.log(`\nA conta ${email.data} (${existente.nomeUsuario}) já existia: agora é administradora e está ativa.`);
        console.log("A senha não foi alterada.\n");
        return;
    }

    const senhaBruta = process.env.ADMIN_SENHA;
    if (!senhaBruta) {
        sair("A conta ainda não existe: defina também ADMIN_SENHA no arquivo .env.");
    }
    const senha = senhaSchema.safeParse(senhaBruta);
    if (!senha.success) {
        sair(`ADMIN_SENHA inválida: ${senha.error.issues[0]?.message ?? "formato incorreto."}`);
    }

    // Reaproveita o cadastro normal (hash da senha, nome de usuário único) e depois promove
    const usuario = await authService.cadastrar({
        email: email.data,
        senha: senha.data,
        nomeUsuario: process.env.ADMIN_NOME_USUARIO || "admin",
    });
    await usuarioRepository.definirPerfil(usuario.id, "admin");

    console.log(`\nAdministrador criado: ${usuario.email} (nome de usuário: ${usuario.nomeUsuario}).`);
    console.log("Dica: depois de entrar, remova ADMIN_SENHA do .env.\n");
}

try {
    await principal();
} catch (erro) {
    if (!(erro instanceof Error && erro.message === "encerrado")) {
        console.error("\nFalha ao criar o administrador:", erro, "\n");
        process.exitCode = 1;
    }
} finally {
    await pool.end();
}
