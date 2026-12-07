## 📡 API – Rotas

Todas as rotas ficam sob o prefixo `/api` (ex.: `http://localhost:3000/api/health`).
Os dados são enviados e recebidos em JSON, exceto o upload de avatar (`multipart/form-data`).

### Resumo

| Método | Rota | Descrição | Login |
|---|---|---|---|
| `GET` | `/api/health` | Verifica se a API e o banco estão no ar | Não |
| `POST` | `/api/auth/register` | Cadastra um novo usuário (RF001) | Não |
| `POST` | `/api/auth/login` | Autentica e devolve o token (RF002) | Não |
| `GET` | `/api/auth/me` | Retorna o usuário dono do token | Sim |
| `GET` | `/api/perfil` | Retorna o perfil do usuário logado (RF003) | Sim |
| `PUT` / `PATCH` | `/api/perfil` | Atualiza os dados do perfil (parcial) | Sim |
| `PUT` | `/api/perfil/senha` | Troca a senha | Sim |
| `PUT` | `/api/perfil/avatar` | Envia ou substitui o avatar | Sim |
| `DELETE` | `/api/perfil/avatar` | Remove o avatar | Sim |
| `GET` | `/api/uploads/avatars/<arquivo>` | Entrega a imagem do avatar (pública) | Não |

### Autenticação

As rotas marcadas com **Login = Sim** exigem o cabeçalho:

```
Authorization: Bearer <token>
```

O token é obtido em `POST /api/auth/login` e vale por 1 dia (`JWT_EXPIRES_IN`).
Sem token válido a API responde **401**. Se a conta estiver bloqueada, responde **403**.

### Formato de erro

Todos os erros seguem o mesmo formato (`campos` só aparece quando o erro é de um campo específico):

```json
{
  "mensagem": "Dados inválidos.",
  "campos": { "email": "E-mail inválido." }
}
```

Rotas inexistentes (ou com método errado) respondem **404** `"Rota não encontrada."`.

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

---

### `GET /api/health`

Confere se a API está no ar e se o MySQL responde.

- **200** `{ "mensagem": "...", "status": "online", "banco": "conectado" }`
- **503** API no ar, mas sem conexão com o banco (`"banco": "desconectado"`)

### `POST /api/auth/register`

Cadastra um usuário comum. A senha é salva com hash (bcrypt).

```json
{ "nomeUsuario": "maria_silva", "email": "maria@email.com", "senha": "senha1234" }
```

Regras: `nomeUsuario` de 3 a 30 caracteres (letras, números e `_`); `email` válido;
`senha` de 8 a 72 caracteres, com ao menos uma letra e um número.
`nome`, `sobrenome` e `telefone` não são pedidos no cadastro: são preenchidos depois, em `PUT /api/perfil`.

- **201** `{ "mensagem": "...", "usuario": { ... } }`
- **400** dados inválidos (`campos` com um erro por campo)
- **409** e-mail e/ou nome de usuário já cadastrado

### `POST /api/auth/login`

Autentica o usuário.

```json
{ "email": "maria@email.com", "senha": "senha1234" }
```

- **200** `{ "mensagem": "...", "token": "<jwt>", "usuario": { ... } }`
- **400** campos faltando
- **401** e-mail ou senha incorretos
- **403** conta bloqueada

### `GET /api/auth/me`

Retorna o usuário dono do token. Útil para restaurar a sessão ao recarregar a página.

- **200** `{ "usuario": { ... } }`
- **401** token ausente, inválido ou expirado · **403** conta bloqueada

### `GET /api/perfil`

Retorna os dados do perfil do usuário logado.

- **200** `{ "usuario": { ... } }`

### `PUT` ou `PATCH /api/perfil`

Atualiza os dados do perfil. Os dois métodos fazem a mesma coisa.

A atualização é **parcial**: todos os campos são opcionais, mas é preciso enviar ao menos um.
Só os campos enviados são alterados; os que não vierem ficam como estão.
Para **apagar** um valor (`nome`, `sobrenome` ou `telefone`), envie `""` ou `null`.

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
| `telefone` | DDD + número, 10 a 13 dígitos; aceita máscara, `(85) 99999-9999` e `+55 85 99999-9999`; é salvo só com os dígitos |

Campos que não estão na tabela (como `perfil`, `status`, `id` ou `senhaHash`) são ignorados.

- **200** `{ "mensagem": "...", "usuario": { ... } }`
- **400** dados inválidos (`campos` indica qual campo falhou) ou nenhum campo enviado
- **409** `nomeUsuario` e/ou `email` já em uso por outra pessoa

Observações:

- Trocar o `email` muda o e-mail usado no login. O token atual continua válido.
- Enviar o próprio e-mail ou nome de usuário atual não gera conflito.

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
- **400** `campos.senhaAtual` (atual incorreta) ou `campos.novaSenha` (fraca ou igual à atual)

### `PUT /api/perfil/avatar`

Envia ou substitui o avatar. O corpo é `multipart/form-data` com **um único arquivo**
no campo chamado exatamente `avatar` (JPG, PNG ou WEBP, até 2 MB).
O tipo é validado pelo conteúdo real do arquivo, e a imagem anterior é apagada.

- **200** `{ "mensagem": "...", "usuario": { ... } }` (veja o novo `avatarUrl`)
- **400** arquivo ausente, tipo inválido, maior que 2 MB ou campo com nome errado

### `DELETE /api/perfil/avatar`

Remove o avatar atual (`avatarUrl` volta a `null`).

- **200** `{ "mensagem": "...", "usuario": { ... } }`

### `GET /api/uploads/avatars/<arquivo>`

Serve a imagem de avatar. É o caminho que vem em `avatarUrl`
e pode ser usado direto em `<img src="...">`.

---

### Banco de dados: colunas novas em `usuarios`

Foram adicionadas as colunas `nome`, `sobrenome` e `telefone` (todas opcionais).

- **Banco novo:** rode `database/schema.sql`. Ele já cria a tabela com as colunas.
- **Banco criado antes desta mudança:** rode **uma única vez** `database/migracao_perfil.sql`. Os usuários existentes são preservados.

Não rode a migração em um banco que já tem as colunas: o MySQL responde com erro de coluna duplicada.