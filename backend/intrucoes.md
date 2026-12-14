## 📡 API – Rotas

Todas as rotas ficam sob o prefixo `/api` (ex.: `http://localhost:3000/api/health`).
Os dados são enviados e recebidos em JSON, exceto os envios de imagem (`multipart/form-data`).

### Resumo

| Método | Rota | Descrição | Acesso |
|---|---|---|---|
| `GET` | `/api/health` | Verifica se a API e o banco estão no ar | Público |
| `POST` | `/api/auth/register` | Cadastra um novo usuário (RF001) | Público |
| `POST` | `/api/auth/login` | Autentica e devolve o token (RF002) | Público |
| `GET` | `/api/auth/me` | Retorna o usuário dono do token | Login |
| `GET` | `/api/perfil` | Retorna o perfil do usuário logado (RF003) | Login |
| `PUT` / `PATCH` | `/api/perfil` | Atualiza os dados do perfil (parcial) | Login |
| `PUT` | `/api/perfil/senha` | Troca a senha | Login |
| `PUT` | `/api/perfil/avatar` | Envia ou substitui o avatar | Login |
| `DELETE` | `/api/perfil/avatar` | Remove o avatar | Login |
| `POST` | `/api/relatos` | Reporta um problema, com até 3 imagens (RF004) | Login |
| `GET` | `/api/relatos` | Lista os relatos do próprio usuário | Login |
| `GET` | `/api/anuncios` | Lista os anúncios ativos no feed (busca, filtros, paginação) | Público |
| `GET` | `/api/anuncios/meus` | Lista os anúncios do usuário logado (ativos e resolvidos) | Login |
| `GET` | `/api/anuncios/:id` | Detalha um anúncio | Público |
| `POST` | `/api/anuncios` | Publica um novo anúncio, com até 3 imagens | Login |
| `PUT` / `PATCH` | `/api/anuncios/:id` | Atualiza dados e/ou imagens de um anúncio do próprio usuário | Login (autor) |
| `PATCH` | `/api/anuncios/:id/status` | Marca o anúncio como `resolvido` ou reativa como `ativo` | Login (autor) |
| `DELETE` | `/api/anuncios/:id` | Exclui um anúncio do próprio usuário (e suas fotos) | Login (autor) |
| `GET` | `/api/admin/status` | Painel de monitoramento do sistema | Admin |
| `GET` | `/api/admin/usuarios` | Lista usuários (busca, filtros, paginação) | Admin |
| `GET` | `/api/admin/usuarios/:id` | Detalha uma conta | Admin |
| `PATCH` | `/api/admin/usuarios/:id/status` | Bloqueia ou reativa uma conta | Admin |
| `DELETE` | `/api/admin/usuarios/:id` | Exclui uma conta | Admin |
| `GET` | `/api/admin/relatos` | Lista os relatos (fila do administrador) | Admin |
| `GET` | `/api/admin/relatos/:id` | Detalha um relato | Admin |
| `PATCH` | `/api/admin/relatos/:id` | Atualiza o status e responde um relato | Admin |
| `GET` | `/api/admin/anuncios` | Lista todos os anúncios (ativos e resolvidos) | Admin |
| `GET` | `/api/admin/anuncios/:id` | Detalha qualquer anúncio | Admin |
| `PATCH` | `/api/admin/anuncios/:id/status` | Altera o status de qualquer anúncio (`ativo` / `resolvido`) | Admin |
| `DELETE` | `/api/admin/anuncios/:id` | Exclui qualquer anúncio (e suas fotos) | Admin |
| `GET` | `/api/uploads/avatars/<arquivo>` | Entrega a imagem de um avatar | Público |
| `GET` | `/api/uploads/relatos/<arquivo>` | Entrega a imagem anexada a um relato | Público |
| `GET` | `/api/uploads/anuncios/<arquivo>` | Entrega a foto de um anúncio | Público |

### Autenticação

As rotas com acesso **Login** ou **Admin** exigem o cabeçalho:

```
Authorization: Bearer <token>
```

- O token é obtido em `POST /api/auth/login` e vale por 1 dia (`JWT_EXPIRES_IN`).
- Sem token válido a API responde **401**. Conta bloqueada responde **403**.
- Rotas **Admin** também respondem **403** para usuários comuns.
- O perfil e o status do usuário são lidos do banco **a cada requisição**: bloquear uma conta derruba o acesso na hora, mesmo com o token ainda dentro da validade.
- Não existe rota de logout: sair é apenas descartar o token no front.

### Formato de erro

Todos os erros seguem o mesmo formato:

```json
{
  "mensagem": "A senha deve ter no mínimo 8 caracteres.",
  "campos": { "senha": "A senha deve ter no mínimo 8 caracteres." }
}
```

- `mensagem`: texto pronto para mostrar ao usuário. Em erros de campo, já traz o motivo específico.
- `campos`: só aparece quando o erro é de campos específicos (um motivo por campo).
- Rotas inexistentes (ou com método errado) respondem **404** `"Rota não encontrada."`.

| Código | Significado |
|---|---|
| 400 | Dados inválidos |
| 401 | Não autenticado, token inválido/expirado ou credenciais incorretas |
| 403 | Sem permissão (conta bloqueada ou rota de administrador) |
| 404 | Rota ou registro não encontrado |
| 409 | Conflito (e-mail ou nome de usuário já em uso) |
| 429 | Muitas tentativas (limite de requisições) |
| 500 | Erro interno |

### Limite de tentativas (erro 429)

Para dificultar ataques de força bruta e spam, algumas rotas têm limite:

| Rota | Limite | Por |
|---|---|---|
| `POST /api/auth/login` | 10 **erros** a cada 15 minutos (logins corretos não contam) | IP |
| `POST /api/auth/register` | 30 cadastros por hora | IP |
| `PUT /api/perfil/senha` | 10 **erros** a cada 15 minutos | usuário |
| `POST /api/relatos` | 10 relatos por hora | usuário |
| `POST /api/anuncios` | 20 anúncios por hora | usuário |

Ao estourar, a API responde **429** com `{ "mensagem": "Muitas tentativas de login. Tente novamente em 15 minutos." }`
e os cabeçalhos `Retry-After` e `RateLimit-*`.

Os contadores ficam na memória do servidor: reiniciar a API zera tudo.
Em desenvolvimento, `RATE_LIMIT_DESATIVADO=true` no `.env` desliga os limites.

### Objeto `usuario`

```json
{
  "id": 1,
  "nomeUsuario": "maria_silva",
  "nome": "Maria",
  "sobrenome": "Silva",
  "telefone": "85999999999",
  "email": "maria@email.com",
  "avatarUrl": null,
  "perfil": "comum",
  "status": "ativo",
  "criadoEm": "2026-12-03T10:46:09.000Z"
}
```

- `nome`, `sobrenome` e `telefone` são opcionais: vêm `null` até serem preenchidos no perfil.
- `telefone` é guardado apenas com dígitos (a formatação, como `(85) 99999-9999`, fica por conta do front).
- `perfil`: `comum` ou `admin` · `status`: `ativo` ou `bloqueado`.
- A senha nunca é devolvida.

### Objeto `relato`

```json
{
  "id": 7,
  "tipo": "bug",
  "titulo": "Não consigo publicar um anúncio",
  "descricao": "Ao clicar em publicar nada acontece.",
  "pagina": "Página de anúncios",
  "status": "aberto",
  "resposta": null,
  "resolvidoEm": null,
  "criadoEm": "2026-12-10T14:30:00.000Z",
  "atualizadoEm": "2026-12-10T14:30:00.000Z",
  "anexos": ["/api/uploads/relatos/3f2c...-a1.png"],
  "autor": { "id": 1, "nomeUsuario": "maria_silva", "email": "maria@email.com" }
}
```

- `tipo`: `bug`, `dificuldade`, `sugestao` ou `outro`.
- `status`: `aberto`, `em_andamento` ou `resolvido`.
- `autor` é `null` quando a conta do autor foi excluída (o relato é mantido como histórico).

### Objeto `anuncio`

```json
{
  "id": 12,
  "tipo": "perdido",
  "titulo": "Carteira preta",
  "categoria": "acessorios",
  "descricao": "Perdi minha carteira próximo à praça central.",
  "local": "Praça central",
  "data": "2026-12-10",
  "status": "ativo",
  "criadoEm": "2026-12-10T15:00:00.000Z",
  "atualizadoEm": "2026-12-10T15:00:00.000Z",
  "imagens": ["/api/uploads/anuncios/8a1f...-01.jpg"],
  "autor": { "id": 1, "nomeExibicao": "Maria Silva", "avatarUrl": null }
}
```

- `tipo`: `perdido` ou `encontrado`.
- `categoria`: `documentos`, `eletronicos`, `acessorios`, `roupas`, `chaves` ou `outros`.
- `data`: data da ocorrência no formato `AAAA-MM-DD`.
- `status`: `ativo` ou `resolvido`.
- `imagens`: lista com os endereços públicos das fotos (0 a 3 itens).
- `autor`: traz apenas `id`, `nomeExibicao` (`"Nome Sobrenome"` ou, se vazio, `nomeUsuario`) e `avatarUrl` — sem e-mail nem telefone públicos.

### Paginação

As listagens aceitam `?pagina=1&limite=10` (limite máximo 50) e respondem com:

```json
{ "usuarios": [ ... ], "paginacao": { "pagina": 1, "limite": 10, "total": 25, "totalPaginas": 3 } }
```

Parâmetros de busca e filtro enviados **vazios** (`?status=`) são tratados como não informados.

---

## Autenticação e acesso

### `GET /api/health`

Confere se a API está no ar e se o MySQL responde.

- **200** `{ "mensagem": "...", "status": "online", "banco": "conectado" }`
- **503** API no ar, mas sem conexão com o banco (`"banco": "desconectado"`)

### `POST /api/auth/register`

Cadastra um usuário comum. A senha é salva com hash (bcrypt). Nunca cria administradores.

```json
{ "email": "maria@email.com", "senha": "senha1234", "nomeUsuario": "maria_silva" }
```

- `email`: válido e **único** (guardado em minúsculas).
- `senha`: 8 a 72 caracteres, com ao menos uma letra e um número.
- `nomeUsuario`: **opcional**. É tratado como sugestão: o servidor remove caracteres inválidos e, se estiver
  ausente ou já em uso, gera um nome válido e único (ex.: `joao.silva` vira `joao_silva`; se já existir, `joao_silva_2`).
  O nome definitivo vem na resposta e pode ser trocado depois em `PUT /api/perfil`.
- `nome`, `sobrenome` e `telefone` não são pedidos aqui: são preenchidos depois, em `PUT /api/perfil`.

Respostas:

- **201** `{ "mensagem": "...", "usuario": { ... } }`
- **400** dados inválidos
- **409** e-mail já cadastrado
- **429** muitas tentativas

### `POST /api/auth/login`

Autentica o usuário.

```json
{ "email": "maria@email.com", "senha": "senha1234" }
```

- **200** `{ "mensagem": "...", "token": "<jwt>", "usuario": { ... } }`
- **400** campos faltando
- **401** e-mail ou senha incorretos (a mesma mensagem para os dois casos)
- **403** conta bloqueada
- **429** muitas tentativas de login

### `GET /api/auth/me`

Retorna o usuário dono do token. Útil para restaurar a sessão ao recarregar a página.

- **200** `{ "usuario": { ... } }`
- **401** token ausente, inválido ou expirado · **403** conta bloqueada

---

## Perfil (RF003)

### `GET /api/perfil`

- **200** `{ "usuario": { ... } }`

### `PUT` ou `PATCH /api/perfil`

Atualiza os dados do perfil. Os dois métodos fazem a mesma coisa.

A atualização é **parcial**: todos os campos são opcionais, mas é preciso enviar ao menos um.
Só os campos enviados são alterados. Para **apagar** `nome`, `sobrenome` ou `telefone`, envie `""` ou `null`.

```json
{
  "nomeUsuario": "maria_nova",
  "nome": "Maria",
  "sobrenome": "Silva",
  "email": "maria@email.com",
  "telefone": "(85) 99999-9999"
}
```

| Campo | Regra |
|---|---|
| `nomeUsuario` | 3 a 30 caracteres (letras, números e `_`); único |
| `nome` | até 50 caracteres; apenas letras (com acento), espaços, `'` e `-` |
| `sobrenome` | mesmas regras do `nome` |
| `email` | e-mail válido; único (guardado em minúsculas) |
| `telefone` | DDD + número, 10 a 13 dígitos; aceita máscara e `+55`; é salvo só com os dígitos |

Campos que não estão na tabela (como `perfil`, `status`, `id` ou `senhaHash`) são ignorados.

- **200** `{ "mensagem": "...", "usuario": { ... } }`
- **400** dados inválidos ou nenhum campo enviado
- **409** `nomeUsuario` e/ou `email` em uso por outra pessoa

Trocar o `email` muda o e-mail usado no login; o token atual continua válido.

**Correspondência com o frontend**

| Frontend (`IUser`) | Backend (`usuario`) |
|---|---|
| `username` | `nomeUsuario` |
| `name` | `nome` |
| `lastName` | `sobrenome` |
| `email` | `email` |
| `phone` | `telefone` |
| `avatarUrl` | `avatarUrl` |

### `PUT /api/perfil/senha`

Troca a senha. Exige a senha atual.

```json
{ "senhaAtual": "senha1234", "novaSenha": "novaSenha99" }
```

- **200** `{ "mensagem": "Senha alterada com sucesso." }`
- **400** senha atual incorreta (`campos.senhaAtual`), nova senha fraca ou igual à atual (`campos.novaSenha`)
- **429** muitas tentativas

### `PUT /api/perfil/avatar`

Envia ou substitui o avatar. Corpo `multipart/form-data` com **um único arquivo** no campo `avatar`
(JPG, PNG ou WEBP, até 2 MB). O tipo é validado pelo **conteúdo real** do arquivo, e a imagem anterior é apagada.

- **200** `{ "mensagem": "...", "usuario": { ... } }` (veja o novo `avatarUrl`)
- **400** arquivo ausente, tipo inválido, maior que 2 MB ou campo com nome errado

### `DELETE /api/perfil/avatar`

Remove o avatar atual (`avatarUrl` volta a `null`).

- **200** `{ "mensagem": "...", "usuario": { ... } }`

---

## Relatos de problemas (RF004 – usuário)

### `POST /api/relatos`

Envia um relato de problema, bug, dificuldade ou sugestão. Corpo `multipart/form-data`:

| Campo | Regra |
|---|---|
| `tipo` | obrigatório: `bug`, `dificuldade`, `sugestao` ou `outro` |
| `titulo` | obrigatório, 3 a 100 caracteres |
| `descricao` | obrigatória, 10 a 2000 caracteres |
| `pagina` | opcional, até 100 caracteres (`""` é tratado como não informado) |
| `anexos` | opcional: até **3 imagens** (JPG, PNG ou WEBP, até **5 MB** cada), todas no campo `anexos` |

Também aceita JSON (sem imagens). As imagens são validadas pelo conteúdo real e o relato é gravado
junto com os anexos em uma transação (tudo ou nada).

- **201** `{ "mensagem": "Relato enviado com sucesso.", "relato": { ... } }`
- **400** dados inválidos, imagem inválida, imagem grande demais ou mais de 3 imagens
- **429** muitos relatos em pouco tempo

### `GET /api/relatos`

Lista os relatos do usuário logado (paginado). O usuário vê aqui o `status` e a `resposta` do administrador.

- **200** `{ "relatos": [ ... ], "paginacao": { ... } }`

---

## Anúncios (CRUD)

### `GET /api/anuncios`

Lista o feed público de anúncios **ativos** (de contas ativas), do mais recente para o mais antigo. Não exige login.

Filtros opcionais na query string: `tipo` (`perdido` | `encontrado`), `categoria`, `busca` (título, descrição ou local, até 50 caracteres), `pagina` e `limite`.

- **200** `{ "anuncios": [ ... ], "paginacao": { ... } }`
- **400** filtro ou paginação inválidos

### `GET /api/anuncios/meus`

Lista os anúncios do usuário logado (aba **"Meus anúncios"**), incluindo `ativo` e `resolvido`. Exige login.

Filtros opcionais: `tipo`, `categoria`, `status` (`ativo` | `resolvido`), `busca`, `pagina` e `limite`.

- **200** `{ "anuncios": [ ... ], "paginacao": { ... } }`

### `GET /api/anuncios/:id`

Detalha um anúncio específico. Não exige login.

- **200** `{ "anuncio": { ... } }` · **400** id inválido · **404** anúncio não encontrado

### `POST /api/anuncios`

Publica um novo anúncio. Exige login. Corpo `multipart/form-data` (ou JSON, quando não houver fotos):

| Campo | Regra |
|---|---|
| `tipo` | obrigatório: `perdido` ou `encontrado` |
| `titulo` | obrigatório, 2 a 100 caracteres |
| `categoria` | obrigatória: `documentos`, `eletronicos`, `acessorios`, `roupas`, `chaves` ou `outros` |
| `descricao` | obrigatória, 5 a 1000 caracteres |
| `local` | obrigatório, 2 a 150 caracteres |
| `data` | obrigatória, formato `AAAA-MM-DD`, entre `2000-01-01` e a data atual (sem datas futuras) |
| `imagens` | opcional: até **3 imagens** (JPG, PNG ou WEBP, até **5 MB** cada), todas no campo `imagens` |

As imagens são validadas pelo conteúdo real e gravadas junto com o anúncio em uma transação (tudo ou nada).

- **201** `{ "mensagem": "Anúncio publicado com sucesso.", "anuncio": { ... } }`
- **400** dados inválidos, imagem inválida, imagem grande demais ou mais de 3 imagens
- **429** muitos anúncios em pouco tempo

### `PUT` ou `PATCH /api/anuncios/:id`

Atualiza um anúncio do próprio usuário. Os dois métodos fazem a mesma coisa (atualização **parcial**): só os campos enviados são alterados.

Aceita **JSON** (para alterar dados de texto, `status` e/ou `imagensRemover`) ou **`multipart/form-data`** (para também enviar novas fotos no campo `imagens`). É obrigatório enviar ao menos um campo ou imagem.

| Campo (todos opcionais) | Regra |
|---|---|
| `tipo`, `titulo`, `categoria`, `descricao`, `local`, `data` | mesmas regras do `POST /api/anuncios` |
| `status` | `ativo` ou `resolvido` |
| `imagensRemover` | endereços das fotos atuais do anúncio que devem ser removidas (aceita array JSON, string JSON de array ou um/vários campos `imagensRemover` no `FormData`) |
| `imagens` | novas fotos (JPG, PNG ou WEBP, até 5 MB cada). O total final (`atuais - removidas + novas`) não pode passar de **3 imagens** |

As fotos removidas são apagadas do disco após a confirmação no banco.

- **200** `{ "mensagem": "Anúncio atualizado com sucesso.", "anuncio": { ... } }`
- **400** dados inválidos, nenhum campo/imagem enviado, imagem informada em `imagensRemover` não pertence ao anúncio ou limite de 3 imagens excedido
- **403** tentativa de editar anúncio de outro usuário
- **404** anúncio não encontrado

### `PATCH /api/anuncios/:id/status`

Atalho para o autor marcar o anúncio como resolvido ou reativá-lo.

```json
{ "status": "resolvido" }
```

- **200** `{ "mensagem": "Anúncio marcado como resolvido.", "anuncio": { ... } }` (ou `"Anúncio reativado com sucesso."`)
- **400** status inválido · **403** anúncio de outro usuário · **404** anúncio não encontrado

### `DELETE /api/anuncios/:id`

Exclui um anúncio do próprio usuário e remove as fotos dele do disco.

- **200** `{ "mensagem": "Anúncio excluído com sucesso." }`
- **403** anúncio de outro usuário · **404** anúncio não encontrado

---

## Administração (RF004 – administrador)

Todas as rotas abaixo exigem login **e** perfil `admin`.

Regras da manutenção de contas:

- O administrador só gerencia contas de **usuários comuns**. Bloquear ou excluir um administrador
  (inclusive a si mesmo) responde **403** `"Não é possível alterar contas de administradores."`.
- **Bloquear** é reversível e preserva o histórico (os anúncios da conta bloqueada saem do feed público enquanto ela estiver bloqueada). **Excluir** é definitivo: apaga a conta, o avatar, os anúncios e as fotos dos anúncios,
  mas os relatos do usuário continuam, com `autor: null`.

### `GET /api/admin/status`

Painel de monitoramento ("Visão geral").

```json
{
  "sistema": { "status": "online", "iniciadoEm": "...", "uptimeSegundos": 3600, "versaoNode": "v22.0.0", "memoriaMB": 85 },
  "banco": { "status": "conectado", "latenciaMs": 3 },
  "usuarios": { "total": 25, "ativos": 24, "bloqueados": 1, "admins": 2 },
  "relatos": { "abertos": 4, "emAndamento": 1, "resolvidos": 12 },
  "anuncios": { "total": 18, "ativos": 12, "resolvidos": 6, "perdidos": 10, "encontrados": 8 },
  "verificadoEm": "..."
}
```

### `GET /api/admin/usuarios`

Lista usuários. Filtros opcionais: `busca` (nome de usuário, nome, sobrenome ou e-mail), `status` (`ativo` | `bloqueado`),
`perfil` (`comum` | `admin`), `pagina` e `limite`.

- **200** `{ "usuarios": [ ... ], "paginacao": { ... } }`

### `GET /api/admin/usuarios/:id`

- **200** `{ "usuario": { ... } }` · **400** id inválido · **404** não encontrado

### `PATCH /api/admin/usuarios/:id/status`

```json
{ "status": "bloqueado" }
```

`status`: `bloqueado` ou `ativo`. O acesso do usuário bloqueado cai imediatamente.

- **200** `{ "mensagem": "Conta bloqueada com sucesso.", "usuario": { ... } }`
- **400** status inválido · **403** conta de administrador · **404** não encontrado

### `DELETE /api/admin/usuarios/:id`

- **200** `{ "mensagem": "Conta excluída com sucesso." }`
- **403** conta de administrador · **404** não encontrado

### `GET /api/admin/relatos`

Lista os relatos de todos os usuários. Filtros opcionais: `status`, `tipo`, `pagina` e `limite`.

- **200** `{ "relatos": [ ... ], "paginacao": { ... } }`

### `GET /api/admin/relatos/:id`

- **200** `{ "relato": { ... } }` · **404** não encontrado

### `PATCH /api/admin/relatos/:id`

Atualiza o andamento e, opcionalmente, responde ao usuário.

```json
{ "status": "resolvido", "resposta": "Corrigido na versão 1.2." }
```

- `status`: `aberto`, `em_andamento` ou `resolvido`. Ao resolver, o sistema registra quem resolveu e quando;
  ao reabrir, esses dados são limpos (a resposta anterior é mantida).
- `resposta`: opcional, até 1000 caracteres.
- **200** `{ "mensagem": "...", "relato": { ... } }` · **400** status inválido · **404** não encontrado

### `GET /api/admin/anuncios`

Lista todos os anúncios do sistema (ativos e resolvidos, inclusive de contas bloqueadas). Filtros opcionais: `tipo`, `categoria`, `status`, `busca`, `usuarioId`, `pagina` e `limite`.

- **200** `{ "anuncios": [ ... ], "paginacao": { ... } }`

### `GET /api/admin/anuncios/:id`

- **200** `{ "anuncio": { ... } }` · **400** id inválido · **404** não encontrado

### `PATCH /api/admin/anuncios/:id/status`

Altera o status de qualquer anúncio (`ativo` ou `resolvido`).

```json
{ "status": "resolvido" }
```

- **200** `{ "mensagem": "Anúncio marcado como resolvido.", "anuncio": { ... } }` (ou `"Anúncio reativado com sucesso."`)
- **400** status inválido · **404** não encontrado

### `DELETE /api/admin/anuncios/:id`

Remove qualquer anúncio (moderação) e apaga suas fotos do disco.

- **200** `{ "mensagem": "Anúncio excluído com sucesso." }` · **404** não encontrado

---

## Imagens enviadas

- `GET /api/uploads/avatars/<arquivo>`, `GET /api/uploads/relatos/<arquivo>` e `GET /api/uploads/anuncios/<arquivo>` entregam as imagens e podem ser usadas direto em `<img src="...">`.
- Os arquivos recebem nomes aleatórios (UUID) gerados pelo servidor, impossíveis de adivinhar. As imagens ficam
  públicas para quem tiver o endereço exato (mesmo modelo dos avatares).
- Ficam em `backend/uploads/` (não vai para o Git).

---

## Banco de dados

Tabelas: `usuarios`, `relatos`, `relato_anexos`, `anuncios` e `anuncio_imagens` (script em `database/schema.sql`).

- **Banco novo:** rode `database/schema.sql`. Ele é seguro de rodar mais de uma vez (usa `IF NOT EXISTS`) e **cria as tabelas que ainda não existem**, sem tocar nos dados.
- **Banco criado antes das colunas `nome`, `sobrenome` e `telefone`:** rode **uma única vez** `database/migracao_perfil.sql`
  (se o seu banco já tem essas colunas, ele responde com erro de coluna duplicada, e nesse caso basta ignorar).

## Primeiro administrador

Nenhuma rota cria administradores (o cadastro sempre gera usuários comuns). Para criar o primeiro:

1. No `.env`, acrescente:
   ```
   ADMIN_EMAIL=admin@email.com
   ADMIN_SENHA=SenhaForte123
   ADMIN_NOME_USUARIO=admin
   ```
2. Rode, dentro de `backend/`:
   ```bash
   npm run seed:admin
   ```
3. Remova `ADMIN_SENHA` do `.env`.

O script pode ser rodado várias vezes: se o e-mail já existir, a conta é **promovida a administradora e reativada**
(a senha não é alterada). `ADMIN_SENHA` só é necessária quando a conta ainda não existe.

## Testes

- **Automatizados** (44 testes, cobrem todas as rotas): `npm test` dentro de `backend/`, com o MySQL ligado e o `.env` preenchido.
  Os dados criados pelos testes são apagados no final.
- **Postman / Insomnia:** importe `docs/AchadosEPerdidos.postman_collection.json`. Rode as pastas na ordem (0 a 5).
  A pasta *Manual* exige escolher arquivos de imagem.
