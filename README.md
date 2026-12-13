# AchadosEPerdidos
Projeto de um site de achados e perdidos criado com React, typescript e Express. 

## Tecnologias

- **Frontend:** React, TypeScript e Vite
- **Backend:** Node.js, TypeScript e Express
- **Banco de dados:** MySQL 8

## Estrutura do projeto

```
AchadosEPerdidos/
├── backend/      API (Express + MySQL)
│   ├── database/       schema.sql e migração do banco
│   ├── docs/           coleção do Postman/Insomnia
│   ├── intrucoes.md    documentação completa das rotas da API
│   └── src/            código (routes, controllers, services, repositories...)
└── frontend/     Interface (React + Vite)
```

## Como rodar o backend

### Pré-requisitos
- Node.js
- MySQL Server 8.x em execução

### Passo a passo
1. Entre na pasta do backend e instale as dependências:
   ```bash
   cd backend
   npm install
   ```
2. Crie o banco de dados e as tabelas (o MySQL vai pedir sua senha):
   ```bash
   mysql -u root -p -e "source database/schema.sql"
   ```
   OBS: O comando acima pode apresentar erro não reconhecendo o "mysql". Muito provavelmente deve ser a falta da configuração da variável de ambiente mostrando onde encontra-se o arquivo mysql.exe (ao menos foi o que aconteceu comigo). Tem então duas opções para lidar com isso:
   - Adicionar a variável de ambiente: basta encontrar onde está o executável, copiar o caminho e adicionar;
   - Rodar o comando que está no arquivo ./database/schema.sql pelo próprio MySQL (por exemplo, abrindo o arquivo no MySQL Workbench e clicando no raio ⚡).

   O `schema.sql` pode ser rodado mais de uma vez sem perder dados: ele só cria o que ainda não existe.
3. Crie o seu `.env` a partir do modelo e preencha os valores:
   ```bash
   cp .env.example .env
   ```
   (no CMD do Windows: `copy .env.example .env`)

   | Variável | O que é |
   |---|---|
   | `PORT` | Porta da API (ex.: `3000`). O front espera a API em `http://localhost:3000` |
   | `FRONTEND_URL` | Endereço do front (ex.: `http://localhost:5173`) |
   | `DB_HOST` / `DB_PORT` | Onde o MySQL roda (ex.: `localhost` e `3306`) |
   | `DB_USER` / `DB_PASSWORD` | Usuário e senha do MySQL |
   | `DB_NAME` | Nome do banco: `achados_perdidos` |
   | `JWT_SECRET` | Chave secreta dos tokens de login. Gere uma com: `node -p "require('crypto').randomBytes(64).toString('hex')"` |
   | `JWT_EXPIRES_IN` | Validade do token (ex.: `1d`) |

   Nunca envie o `.env` para o Git (ele já está no `.gitignore`).
4. Crie o primeiro administrador (veja a seção abaixo).
5. Inicie a API:
   ```bash
   npm run dev
   ```
6. Teste em `http://localhost:3000/api/health`. Deve aparecer `"banco": "conectado"`.

### Banco já criado antes das últimas mudanças?

- Rode o `schema.sql` de novo (passo 2): ele cria as tabelas novas (`relatos` e `relato_anexos`) sem mexer nos usuários.
- Se o seu banco foi criado antes das colunas `nome`, `sobrenome` e `telefone` existirem, rode **uma vez** `database/migracao_perfil.sql`
  (por exemplo, no MySQL Workbench). Se as colunas já existirem, o MySQL avisa de coluna duplicada e você pode ignorar.

### Criar o primeiro administrador

Nenhuma rota cria administradores. Use o script:

1. Acrescente no seu `.env`:
   ```
   ADMIN_EMAIL=admin@email.com
   ADMIN_SENHA=SenhaForte123
   ADMIN_NOME_USUARIO=admin
   ```
2. Rode:
   ```bash
   npm run seed:admin
   ```
3. Depois de criar, **remova `ADMIN_SENHA` do `.env`**.

Pode rodar de novo quando quiser: se o e-mail já existir, a conta é promovida a administradora e reativada (a senha não muda).

## Como rodar o frontend

Com o backend rodando, em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5173`. O front envia as chamadas de `/api` para o backend por um proxy configurado em `frontend/vite.config.ts`
(o alvo é `http://localhost:3000`; se mudar o `PORT` do backend, ajuste lá também e reinicie o front).

## Funcionalidades da primeira sprint

| Requisito | O que faz | Rotas principais |
|---|---|---|
| **RF001** Fazer cadastro | Cria a conta de um novo usuário | `POST /api/auth/register` |
| **RF002** Efetuar login | Autentica e devolve o token de acesso | `POST /api/auth/login`, `GET /api/auth/me` |
| **RF003** Gerenciar perfil | Edita dados, senha e avatar | `/api/perfil`, `/api/perfil/senha`, `/api/perfil/avatar` |
| **RF004** Manutenção do sistema | Admin gerencia contas, monitora o sistema e resolve problemas reportados | `/api/admin/*`, `/api/relatos` |

A documentação de cada rota (corpo, respostas e regras) está em [`backend/intrucoes.md`](backend/intrucoes.md).

## Testes

Dentro de `backend/`, com o MySQL ligado e o `.env` preenchido:

```bash
npm test
```

Roda 35 testes automatizados que cobrem todas as rotas (cadastro, login, perfil, avatar, relatos, administração e limite de tentativas).
Os dados criados pelos testes são apagados no final.

Também há uma coleção para **Postman** e **Insomnia** em `backend/docs/AchadosEPerdidos.postman_collection.json`
(Import → selecione o arquivo). Rode as pastas na ordem; a pasta 4 precisa do administrador criado com `npm run seed:admin`.

## Problemas comuns

| Mensagem / sintoma | Causa provável |
|---|---|
| `Variável de ambiente ausente` ou erro do `dotenv-safe` | Falta alguma variável (ou está vazia) no `.env`. Compare com o `.env.example` |
| `ER_ACCESS_DENIED_ERROR` | `DB_USER` ou `DB_PASSWORD` errados no `.env` |
| `ER_BAD_DB_ERROR` | O `schema.sql` ainda não foi executado |
| `ECONNREFUSED` ao iniciar | O MySQL não está rodando ou `DB_PORT` está errada |
| `Unknown column 'nome'` | Banco antigo: rode `database/migracao_perfil.sql` |
| `Table '...relatos' doesn't exist` | Rode o `schema.sql` de novo |
| **429** "Muitas tentativas" no login | Limite de erros de login por IP (10 a cada 15 min). Reinicie a API para zerar, ou use `RATE_LIMIT_DESATIVADO=true` no `.env` durante o desenvolvimento |
| Upload de imagem recusado | Envie `multipart/form-data` com o campo `avatar` (1 arquivo) ou `anexos` (até 3) e não defina o `Content-Type` manualmente |
| Front recebe 404 em `/api/...` | A API não está rodando, ou o proxy do `vite.config.ts` aponta para outra porta (reinicie o front depois de mudar) |
