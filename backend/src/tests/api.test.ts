// Testes automatizados das rotas da API.
//
// Como rodar (dentro de backend/, com o MySQL ligado e o .env preenchido):
//   npm test
//
// Os testes usam o banco configurado no .env. Tudo que criam (usuários, relatos, imagens)
// tem um prefixo próprio da rodada e é APAGADO no final, então não bagunçam seus dados.
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import type { RowDataPacket } from "mysql2";
import express from "express";

if (process.env.NODE_ENV === "production") {
    throw new Error("Os testes não devem rodar em produção.");
}

// Os testes fazem muitos cadastros/logins seguidos: desliga os limites de tentativas.
// (O funcionamento do limitador é testado separadamente, no último teste.)
process.env.RATE_LIMIT_DESATIVADO = "true";

const { default: app } = await import("../app.js");
const { pool } = await import("../config/database.js");
const { criarLimitador } = await import("../middlewares/limite.middleware.js");
const { removerArquivosAnexos } = await import("../utils/anexos.js");
const { removerArquivoAvatar } = await import("../utils/avatar.js");

// ---------- utilitários ----------

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Corpo = Record<string, any>;

const rodada = Date.now().toString(36);
const SENHA = "Senha1234";
const email = (nome: string, dominio = "teste.local") => `${nome}.${rodada}@${dominio}`;

// Imagens mínimas, só com os bytes iniciais que o backend confere
const PNG = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==",
    "base64",
);
const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64), Buffer.from([0xff, 0xd9])]);
const TEXTO_FALSO = Buffer.from("isto não é uma imagem");

let servidor: Server;
let base = "";

interface OpcoesChamada {
    token?: string | undefined;
    json?: unknown;
    form?: FormData | undefined;
}

async function chamar(metodo: string, caminho: string, opcoes: OpcoesChamada = {}) {
    const cabecalhos: Record<string, string> = {};
    if (opcoes.token) cabecalhos.Authorization = `Bearer ${opcoes.token}`;

    let corpoEnvio: string | FormData | undefined;
    if (opcoes.json !== undefined) {
        cabecalhos["Content-Type"] = "application/json";
        corpoEnvio = JSON.stringify(opcoes.json);
    } else if (opcoes.form) {
        corpoEnvio = opcoes.form;
    }

    const resposta = await fetch(base + caminho, { method: metodo, headers: cabecalhos, body: corpoEnvio ?? null });
    const texto = await resposta.text();
    let corpo: Corpo = {};
    try {
        corpo = JSON.parse(texto) as Corpo;
    } catch {
        // resposta que não é JSON (ex.: imagem)
    }
    return { status: resposta.status, corpo, resposta };
}

function imagem(campo: string, buffer: Buffer, nome: string, tipo: string, form = new FormData()) {
    form.append(campo, new Blob([new Uint8Array(buffer)], { type: tipo }), nome);
    return form;
}

function formRelato(titulo: string, extras: Record<string, string> = {}) {
    const form = new FormData();
    form.append("tipo", extras.tipo ?? "bug");
    form.append("titulo", `Teste ${rodada} ${titulo}`);
    form.append("descricao", extras.descricao ?? "Descrição de teste com mais de dez caracteres.");
    if (extras.pagina !== undefined) form.append("pagina", extras.pagina);
    return form;
}

// Cadastra como o front faz (nomeUsuario = parte do e-mail antes do @) e já faz login
async function criarConta(nome: string, dominio = "teste.local") {
    const enderecoEmail = email(nome, dominio);
    const cadastro = await chamar("POST", "/api/auth/register", {
        json: { nomeUsuario: enderecoEmail.split("@")[0], email: enderecoEmail, senha: SENHA },
    });
    assert.equal(cadastro.status, 201, `cadastro de ${nome}: ${JSON.stringify(cadastro.corpo)}`);

    const login = await chamar("POST", "/api/auth/login", { json: { email: enderecoEmail, senha: SENHA } });
    assert.equal(login.status, 200);
    return {
        id: login.corpo.usuario.id as number,
        email: enderecoEmail,
        nomeUsuario: login.corpo.usuario.nomeUsuario as string,
        token: login.corpo.token as string,
    };
}

async function limparDados() {
    const padraoEmail = `%${rodada}@teste%`;
    const [usuarios] = await pool.query<RowDataPacket[]>("SELECT id, avatar_url FROM usuarios WHERE email LIKE ?", [padraoEmail]);
    const [anexos] = await pool.query<RowDataPacket[]>(
        `SELECT a.arquivo_url FROM relato_anexos a JOIN relatos r ON r.id = a.relato_id WHERE r.titulo LIKE ?`,
        [`Teste ${rodada}%`],
    );

    await removerArquivosAnexos(anexos.map((linha) => String(linha.arquivo_url)));
    for (const usuario of usuarios) {
        await removerArquivoAvatar(usuario.avatar_url as string | null);
    }

    await pool.query("DELETE FROM relatos WHERE titulo LIKE ?", [`Teste ${rodada}%`]); // anexos saem em cascata
    await pool.query("DELETE FROM usuarios WHERE email LIKE ?", [padraoEmail]);
}

type Conta = Awaited<ReturnType<typeof criarConta>>;

// ---------- testes ----------

describe("API Achados e Perdidos", () => {
    let maria: Conta;
    let joao: Conta;
    let admin: Conta;
    let relatoId = 0;

    before(async () => {
        servidor = app.listen(0);
        await new Promise<void>((resolver) => servidor.once("listening", resolver));
        base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
    });

    after(async () => {
        await limparDados();
        await new Promise<void>((resolver) => servidor.close(() => resolver()));
        await pool.end();
    });

    describe("Health", () => {
        it("GET /api/health responde com o banco conectado", async () => {
            const { status, corpo } = await chamar("GET", "/api/health");
            assert.equal(status, 200);
            assert.equal(corpo.banco, "conectado");
        });

        it("rota inexistente responde 404 no formato padrão", async () => {
            const { status, corpo } = await chamar("GET", "/api/nao-existe");
            assert.equal(status, 404);
            assert.equal(corpo.mensagem, "Rota não encontrada.");
        });
    });

    describe("RF001 - Cadastro", () => {
        it("cadastra como o front envia, com nome de usuário derivado do e-mail", async () => {
            maria = await criarConta("maria.silva");
            assert.match(maria.nomeUsuario, /^[A-Za-z0-9_]{3,30}$/);
            assert.ok(maria.nomeUsuario.startsWith("maria_silva_"), `nome gerado: ${maria.nomeUsuario}`);
        });

        it("não devolve hash de senha", async () => {
            const { corpo } = await chamar("GET", "/api/auth/me", { token: maria.token });
            assert.equal(JSON.stringify(corpo).toLowerCase().includes("hash"), false);
        });

        it("recusa e-mail repetido (409) com o motivo na mensagem", async () => {
            const { status, corpo } = await chamar("POST", "/api/auth/register", {
                json: { email: maria.email, senha: SENHA },
            });
            assert.equal(status, 409);
            assert.match(corpo.mensagem, /e-mail/i);
            assert.ok(corpo.campos.email);
        });

        it("recusa senha fraca (400) com o motivo na mensagem", async () => {
            const { status, corpo } = await chamar("POST", "/api/auth/register", {
                json: { email: email("fraca"), senha: "123" },
            });
            assert.equal(status, 400);
            assert.match(corpo.mensagem, /senha/i);
        });

        it("mesmo começo de e-mail em outro provedor ganha sufixo _2", async () => {
            const outro = await criarConta("maria.silva", "teste2.local");
            assert.equal(outro.nomeUsuario, `${maria.nomeUsuario}_2`);
        });
    });

    describe("RF002 - Login e sessão", () => {
        it("recusa senha errada (401) com mensagem genérica", async () => {
            const { status, corpo } = await chamar("POST", "/api/auth/login", {
                json: { email: maria.email, senha: "Errada123" },
            });
            assert.equal(status, 401);
            assert.equal(corpo.mensagem, "E-mail ou senha incorretos.");
        });

        it("mesma mensagem para e-mail inexistente", async () => {
            const { status, corpo } = await chamar("POST", "/api/auth/login", {
                json: { email: email("fantasma"), senha: SENHA },
            });
            assert.equal(status, 401);
            assert.equal(corpo.mensagem, "E-mail ou senha incorretos.");
        });

        it("GET /api/auth/me devolve o usuário do token", async () => {
            const { status, corpo } = await chamar("GET", "/api/auth/me", { token: maria.token });
            assert.equal(status, 200);
            assert.equal(corpo.usuario.email, maria.email);
            assert.equal(corpo.usuario.perfil, "comum");
        });

        it("rotas protegidas recusam requisição sem token ou com token inválido (401)", async () => {
            assert.equal((await chamar("GET", "/api/auth/me")).status, 401);
            assert.equal((await chamar("GET", "/api/perfil")).status, 401);
            assert.equal((await chamar("GET", "/api/auth/me", { token: "abc.def.ghi" })).status, 401);
        });
    });

    describe("RF003 - Perfil", () => {
        before(async () => {
            joao = await criarConta("joao.souza");
        });

        it("atualiza nome, sobrenome e telefone (guarda só os dígitos)", async () => {
            const { status, corpo } = await chamar("PATCH", "/api/perfil", {
                token: maria.token,
                json: { nome: "Maria", sobrenome: "Silva", telefone: "(85) 99999-9999" },
            });
            assert.equal(status, 200);
            assert.equal(corpo.usuario.nome, "Maria");
            assert.equal(corpo.usuario.telefone, "85999999999");
        });

        it("PUT também funciona e a atualização é parcial", async () => {
            const { status, corpo } = await chamar("PUT", "/api/perfil/", {
                token: maria.token,
                json: { sobrenome: "Souza" },
            });
            assert.equal(status, 200);
            assert.equal(corpo.usuario.sobrenome, "Souza");
            assert.equal(corpo.usuario.nome, "Maria"); // não mudou
        });

        it("\"\" apaga o valor", async () => {
            const { corpo } = await chamar("PATCH", "/api/perfil", { token: maria.token, json: { sobrenome: "" } });
            assert.equal(corpo.usuario.sobrenome, null);
        });

        it("valida telefone, nome e corpo vazio (400)", async () => {
            for (const json of [{ telefone: "123" }, { nome: "<script>" }, {}]) {
                const { status } = await chamar("PATCH", "/api/perfil", { token: maria.token, json });
                assert.equal(status, 400, JSON.stringify(json));
            }
        });

        it("campos fora da lista (perfil, status) são ignorados", async () => {
            await chamar("PATCH", "/api/perfil", {
                token: maria.token,
                json: { nome: "Maria", perfil: "admin", status: "bloqueado" },
            });
            const { corpo } = await chamar("GET", "/api/perfil", { token: maria.token });
            assert.equal(corpo.usuario.perfil, "comum");
            assert.equal(corpo.usuario.status, "ativo");
        });

        it("e-mail e nome de usuário de outra pessoa dão 409", async () => {
            const porEmail = await chamar("PATCH", "/api/perfil", { token: maria.token, json: { email: joao.email } });
            assert.equal(porEmail.status, 409);
            const porNome = await chamar("PATCH", "/api/perfil", {
                token: maria.token,
                json: { nomeUsuario: joao.nomeUsuario },
            });
            assert.equal(porNome.status, 409);
        });

        it("troca de senha exige a senha atual", async () => {
            const errada = await chamar("PUT", "/api/perfil/senha", {
                token: joao.token,
                json: { senhaAtual: "Errada123", novaSenha: "NovaSenha99" },
            });
            assert.equal(errada.status, 400);
            assert.match(errada.corpo.mensagem, /senha atual/i);

            const certa = await chamar("PUT", "/api/perfil/senha", {
                token: joao.token,
                json: { senhaAtual: SENHA, novaSenha: "NovaSenha99" },
            });
            assert.equal(certa.status, 200);

            const antiga = await chamar("POST", "/api/auth/login", { json: { email: joao.email, senha: SENHA } });
            assert.equal(antiga.status, 401);
            const nova = await chamar("POST", "/api/auth/login", { json: { email: joao.email, senha: "NovaSenha99" } });
            assert.equal(nova.status, 200);
        });

        it("avatar: aceita imagem real, serve o arquivo e permite remover", async () => {
            const envio = await chamar("PUT", "/api/perfil/avatar", {
                token: maria.token,
                form: imagem("avatar", PNG, "foto.png", "image/png"),
            });
            assert.equal(envio.status, 200);
            const url = envio.corpo.usuario.avatarUrl as string;
            assert.ok(url.startsWith("/api/uploads/avatars/"));

            const arquivo = await fetch(base + url);
            assert.equal(arquivo.status, 200);
            assert.equal(arquivo.headers.get("content-type"), "image/png");

            const remocao = await chamar("DELETE", "/api/perfil/avatar", { token: maria.token });
            assert.equal(remocao.status, 200);
            assert.equal(remocao.corpo.usuario.avatarUrl, null);
        });

        it("avatar: recusa texto disfarçado de imagem e campo com nome errado (400)", async () => {
            const falso = await chamar("PUT", "/api/perfil/avatar", {
                token: maria.token,
                form: imagem("avatar", TEXTO_FALSO, "foto.png", "image/png"),
            });
            assert.equal(falso.status, 400);

            const campoErrado = await chamar("PUT", "/api/perfil/avatar", {
                token: maria.token,
                form: imagem("file", PNG, "foto.png", "image/png"),
            });
            assert.equal(campoErrado.status, 400);
            assert.match(campoErrado.corpo.mensagem, /avatar/);
        });
    });

    describe("RF004 - Relatos de problemas (usuário)", () => {
        it("envia relato sem imagens, como o formulário do front", async () => {
            const { status, corpo } = await chamar("POST", "/api/relatos", {
                token: joao.token,
                form: formRelato("sem imagem", { pagina: "" }),
            });
            assert.equal(status, 201);
            assert.equal(corpo.relato.status, "aberto");
            assert.equal(corpo.relato.pagina, null);
            assert.deepEqual(corpo.relato.anexos, []);
        });

        it("envia relato com 2 imagens", async () => {
            const form = formRelato("com imagens", { tipo: "dificuldade", pagina: "Cadastro" });
            imagem("anexos", PNG, "a.png", "image/png", form);
            imagem("anexos", JPG, "b.jpg", "image/jpeg", form);
            const { status, corpo } = await chamar("POST", "/api/relatos", { token: joao.token, form });
            assert.equal(status, 201);
            assert.equal(corpo.relato.anexos.length, 2);
            relatoId = corpo.relato.id as number;

            const arquivo = await fetch(base + (corpo.relato.anexos[0] as string));
            assert.equal(arquivo.status, 200);
        });

        it("recusa 4 imagens, arquivo falso, tipo inválido e descrição curta (400)", async () => {
            const quatro = formRelato("quatro");
            for (const nome of ["1", "2", "3", "4"]) imagem("anexos", PNG, `${nome}.png`, "image/png", quatro);
            assert.equal((await chamar("POST", "/api/relatos", { token: joao.token, form: quatro })).status, 400);

            const falso = imagem("anexos", TEXTO_FALSO, "x.png", "image/png", formRelato("falso"));
            assert.equal((await chamar("POST", "/api/relatos", { token: joao.token, form: falso })).status, 400);

            const tipo = await chamar("POST", "/api/relatos", {
                token: joao.token,
                form: formRelato("tipo", { tipo: "banana" }),
            });
            assert.equal(tipo.status, 400);

            const curta = await chamar("POST", "/api/relatos", {
                token: joao.token,
                form: formRelato("curta", { descricao: "curta" }),
            });
            assert.equal(curta.status, 400);
            assert.match(curta.corpo.mensagem, /descrição/i);
        });

        it("relato sem login é recusado (401)", async () => {
            assert.equal((await chamar("POST", "/api/relatos", { form: formRelato("sem login") })).status, 401);
        });

        it("cada usuário vê só os próprios relatos", async () => {
            const doJoao = await chamar("GET", "/api/relatos", { token: joao.token });
            assert.equal(doJoao.corpo.paginacao.total, 2);
            const daMaria = await chamar("GET", "/api/relatos", { token: maria.token });
            assert.equal(daMaria.corpo.paginacao.total, 0);
        });
    });

    describe("RF004 - Administração", () => {
        before(async () => {
            admin = await criarConta("admin.chefe");
            await pool.query("UPDATE usuarios SET perfil = 'admin' WHERE id = ?", [admin.id]);
        });

        it("usuário comum e visitante não acessam /api/admin", async () => {
            for (const rota of ["/api/admin/status", "/api/admin/usuarios", "/api/admin/relatos"]) {
                assert.equal((await chamar("GET", rota)).status, 401, `${rota} sem token`);
                assert.equal((await chamar("GET", rota, { token: maria.token })).status, 403, `${rota} como comum`);
            }
        });

        it("status do sistema traz uptime, banco e contagens", async () => {
            const { status, corpo } = await chamar("GET", "/api/admin/status", { token: admin.token });
            assert.equal(status, 200);
            assert.equal(corpo.sistema.status, "online");
            assert.equal(corpo.banco.status, "conectado");
            assert.ok(corpo.usuarios.total >= 3);
            assert.ok(corpo.usuarios.admins >= 1);
            assert.ok(corpo.relatos.abertos >= 2);
        });

        it("lista usuários com busca e paginação, sem hash de senha", async () => {
            const busca = await chamar("GET", `/api/admin/usuarios?busca=${rodada}&limite=2&pagina=1`, { token: admin.token });
            assert.equal(busca.status, 200);
            assert.equal(busca.corpo.usuarios.length, 2);
            assert.ok(busca.corpo.paginacao.total >= 4);
            assert.equal(JSON.stringify(busca.corpo).toLowerCase().includes("hash"), false);

            assert.equal((await chamar("GET", "/api/admin/usuarios?limite=1000", { token: admin.token })).status, 400);
            assert.equal((await chamar("GET", "/api/admin/usuarios/abc", { token: admin.token })).status, 400);
            assert.equal((await chamar("GET", "/api/admin/usuarios/999999999", { token: admin.token })).status, 404);
        });

        it("filtros vazios na query string são tratados como não informados", async () => {
            const usuarios = await chamar("GET", "/api/admin/usuarios?busca=&status=&perfil=&pagina=&limite=", { token: admin.token });
            assert.equal(usuarios.status, 200);
            assert.equal(usuarios.corpo.paginacao.pagina, 1);
            assert.equal(usuarios.corpo.paginacao.limite, 10);

            const relatos = await chamar("GET", "/api/admin/relatos?status=&tipo=&pagina=&limite=", { token: admin.token });
            assert.equal(relatos.status, 200);

            const meus = await chamar("GET", "/api/relatos?pagina=&limite=", { token: maria.token });
            assert.equal(meus.status, 200);

            // valores preenchidos e inválidos continuam sendo recusados
            assert.equal((await chamar("GET", "/api/admin/usuarios?status=banana", { token: admin.token })).status, 400);
        });

        it("busca com tentativa de SQL injection não retorna nada nem quebra", async () => {
            const { status, corpo } = await chamar("GET", `/api/admin/usuarios?busca=${encodeURIComponent("' OR 1=1 -- ")}`, {
                token: admin.token,
            });
            assert.equal(status, 200);
            assert.equal(corpo.usuarios.length, 0);
        });

        it("bloquear derruba o acesso na hora e reativar devolve", async () => {
            const bloqueio = await chamar("PATCH", `/api/admin/usuarios/${maria.id}/status`, {
                token: admin.token,
                json: { status: "bloqueado" },
            });
            assert.equal(bloqueio.status, 200);

            assert.equal((await chamar("GET", "/api/auth/me", { token: maria.token })).status, 403);
            assert.equal((await chamar("POST", "/api/auth/login", { json: { email: maria.email, senha: SENHA } })).status, 403);

            const reativacao = await chamar("PATCH", `/api/admin/usuarios/${maria.id}/status`, {
                token: admin.token,
                json: { status: "ativo" },
            });
            assert.equal(reativacao.status, 200);
            assert.equal((await chamar("GET", "/api/auth/me", { token: maria.token })).status, 200);
        });

        it("admin não bloqueia nem exclui administradores (nem a si mesmo)", async () => {
            const bloquear = await chamar("PATCH", `/api/admin/usuarios/${admin.id}/status`, {
                token: admin.token,
                json: { status: "bloqueado" },
            });
            assert.equal(bloquear.status, 403);
            assert.equal((await chamar("DELETE", `/api/admin/usuarios/${admin.id}`, { token: admin.token })).status, 403);
            assert.equal(
                (await chamar("PATCH", `/api/admin/usuarios/${maria.id}/status`, { token: admin.token, json: { status: "banido" } })).status,
                400,
            );
        });

        it("lista, filtra, detalha e responde relatos", async () => {
            const lista = await chamar("GET", "/api/admin/relatos?status=aberto&tipo=dificuldade", { token: admin.token });
            assert.equal(lista.status, 200);
            const meu = (lista.corpo.relatos as Corpo[]).find((relato) => relato.id === relatoId);
            assert.ok(meu, "o relato com imagens deveria aparecer na lista");
            assert.equal(meu.autor.email, joao.email);

            const detalhe = await chamar("GET", `/api/admin/relatos/${relatoId}`, { token: admin.token });
            assert.equal(detalhe.corpo.relato.anexos.length, 2);

            const andamento = await chamar("PATCH", `/api/admin/relatos/${relatoId}`, {
                token: admin.token,
                json: { status: "em_andamento" },
            });
            assert.equal(andamento.corpo.relato.resolvidoEm, null);

            const resolvido = await chamar("PATCH", `/api/admin/relatos/${relatoId}`, {
                token: admin.token,
                json: { status: "resolvido", resposta: "Corrigido na versão 1.2." },
            });
            assert.equal(resolvido.status, 200);
            assert.ok(resolvido.corpo.relato.resolvidoEm);

            const doUsuario = await chamar("GET", "/api/relatos", { token: joao.token });
            const atualizado = (doUsuario.corpo.relatos as Corpo[]).find((relato) => relato.id === relatoId);
            assert.equal(atualizado?.resposta, "Corrigido na versão 1.2.");

            assert.equal(
                (await chamar("PATCH", `/api/admin/relatos/${relatoId}`, { token: admin.token, json: { status: "fechado" } })).status,
                400,
            );
            assert.equal(
                (await chamar("PATCH", "/api/admin/relatos/999999999", { token: admin.token, json: { status: "resolvido" } })).status,
                404,
            );
        });

        it("excluir uma conta mantém os relatos dela, sem autor", async () => {
            const exclusao = await chamar("DELETE", `/api/admin/usuarios/${joao.id}`, { token: admin.token });
            assert.equal(exclusao.status, 200);

            const login = await chamar("POST", "/api/auth/login", { json: { email: joao.email, senha: "NovaSenha99" } });
            assert.equal(login.status, 401);

            const detalhe = await chamar("GET", `/api/admin/relatos/${relatoId}`, { token: admin.token });
            assert.equal(detalhe.status, 200);
            assert.equal(detalhe.corpo.relato.autor, null);
            assert.equal(detalhe.corpo.relato.anexos.length, 2);
        });
    });

    describe("Limite de tentativas", () => {
        it("responde 429 após o limite; acertos não contam quando apenasFalhas", async () => {
            const anterior = process.env.RATE_LIMIT_DESATIVADO;
            delete process.env.RATE_LIMIT_DESATIVADO; // o limitador lê esta variável a cada requisição

            const miniApp = express();
            miniApp.get(
                "/tentar",
                criarLimitador({ janelaMinutos: 1, maximo: 3, apenasFalhas: true, motivo: "Muitas tentativas de teste." }),
                (requisicao, resposta) => {
                    resposta.status(requisicao.query.ok === "1" ? 200 : 401).json({ ok: requisicao.query.ok === "1" });
                },
            );
            const miniServidor = miniApp.listen(0);
            await new Promise<void>((resolver) => miniServidor.once("listening", resolver));
            const url = `http://127.0.0.1:${(miniServidor.address() as AddressInfo).port}/tentar`;

            try {
                // 5 acertos seguidos não gastam o limite
                for (let i = 0; i < 5; i++) assert.equal((await fetch(`${url}?ok=1`)).status, 200);

                // 3 erros são respondidos normalmente...
                for (let i = 0; i < 3; i++) assert.equal((await fetch(`${url}?ok=0`)).status, 401);

                // ...e a próxima tentativa é bloqueada, com mensagem e cabeçalhos
                const bloqueada = await fetch(`${url}?ok=0`);
                assert.equal(bloqueada.status, 429);
                const corpo = (await bloqueada.json()) as Corpo;
                assert.match(corpo.mensagem, /^Muitas tentativas de teste\. Tente novamente em 1 minuto\.$/);
                assert.ok(bloqueada.headers.get("retry-after"));
                assert.equal(bloqueada.headers.get("ratelimit-limit"), "3");
            } finally {
                if (anterior !== undefined) process.env.RATE_LIMIT_DESATIVADO = anterior;
                await new Promise<void>((resolver) => miniServidor.close(() => resolver()));
            }
        });
    });
});
