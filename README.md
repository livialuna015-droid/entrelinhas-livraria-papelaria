# Entrelinhas - Livraria e Papelaria

Atividade Final de Desenvolvimento WEB — UEPB, Campus V  
Professor: Prof. Dr. Gabriel de Sá

## Tema e objetivo

API para organizar os produtos de uma livraria e papelaria, permitindo listar, cadastrar, editar e excluir itens, além de cadastrar usuários e realizar login.

## Integrante

- Lívia da Silva Luna

## Tecnologias

- Node.js
- Express
- CORS
- Arquivos JSON como armazenamento de dados
- HTML, CSS e JavaScript no Front-End

## Estrutura do projeto

```text
entrelinhas/
├── data/
│   ├── produtos.json
│   └── usuarios.json
├── frontend/
│   ├── index.html
│   ├── script.js
│   └── style.css
├── middlewares/
│   ├── logger.js
│   └── validacoes.js
├── prints/
├── .gitignore
├── index.js
├── package.json
└── README.md
```

## Como executar

1. Instale o Node.js.
2. Abra a pasta do projeto no VS Code.
3. No terminal, execute:

   ```bash
   npm install
   npm start
   ```

4. Acesse `http://localhost:3000` para abrir o Front-End.
5. A API fica disponível em `http://localhost:3000`.

Os arquivos JSON são usados como armazenamento. Os dados cadastrados permanecem nos arquivos após reiniciar o servidor.

## Dados específicos do tema

Além dos campos comuns `id`, `nome` e `preco`, os produtos possuem:

- `categoria`: informa se o item é `Livro` ou `Papelaria`.
- `quantidade`: quantidade disponível no estoque.
- `autor`: autor do livro; fica `null` para itens de papelaria.
- `anoPublicacao`: ano de publicação do livro; fica `null` para itens de papelaria.

### Regra de negócio

O middleware `validarAnoPublicacao` é exclusivo do tema: quando a categoria for `Livro`, o cadastro ou a edição exige autor e ano de publicação válido (entre 1450 e o ano atual). Para produtos da categoria `Papelaria`, esses dois campos não são obrigatórios.

## Rotas da API e middlewares

Os middlewares globais são `cors()`, `logger` e `express.json()`. Além deles, cada rota possui middleware específico.

| Método e rota | Middlewares específicos | Respostas principais |
|---|---|---|
| GET `/produtos` | `verificarArquivo` | 200, 500 |
| GET `/produtos/:id` | `validarId`, `verificarArquivo` | 200, 400, 404, 500 |
| POST `/produtos` | `validarProduto`, `validarAnoPublicacao` | 201, 400 |
| PUT `/produtos/:id` | `validarId`, `validarProduto`, `validarAnoPublicacao` | 200, 400, 404 |
| DELETE `/produtos/:id` | `validarId`, `verificarArquivo` | 204, 400, 404, 500 |
| POST `/usuarios` | `validarUsuario` | 201, 400, 409, 500 |
| POST `/login` | `validarLogin` | 200, 400, 401, 500 |

### Regras de validação

- IDs precisam ser numéricos; caso contrário, a API responde 400.
- Produto precisa ter nome, categoria permitida, preço maior que zero e quantidade inteira não negativa.
- Livro precisa ter autor e ano de publicação válido.
- Usuário precisa ter nome, e-mail com `@` e senha.
- E-mail já cadastrado retorna 409.
- Login com credenciais incorretas retorna 401.
- A senha não é enviada nas respostas de cadastro ou login.

## Exemplos para testar no Thunder Client ou Postman

Use o endereço base `http://localhost:3000` e selecione Body > JSON nos testes POST e PUT.

### POST `/produtos` — cadastrar livro (201)

```json
{
  "nome": "A Hora da Estrela",
  "categoria": "Livro",
  "preco": 35.9,
  "quantidade": 5,
  "autor": "Clarice Lispector",
  "anoPublicacao": 1977
}
```

### POST `/produtos` — testar bloqueio da regra do tema (400)

```json
{
  "nome": "Livro sem autor",
  "categoria": "Livro",
  "preco": 20,
  "quantidade": 2,
  "anoPublicacao": 2020
}
```

### POST `/usuarios` — cadastrar usuário (201)

```json
{
  "nome": "Ana Souza",
  "email": "ana@email.com",
  "senha": "senha123"
}
```

Envie o mesmo e-mail novamente para testar a resposta 409.

### POST `/login` — login de demonstração (200)

O arquivo `data/usuarios.json` já contém um usuário para o teste individual:

```json
{
  "email": "livia@exemplo.com",
  "senha": "teste123"
}
```

Esse e-mail é apenas demonstrativo. A senha está em texto simples porque o projeto usa JSON e tem finalidade acadêmica; isso não deve ser usado em um sistema real.

## Registro no terminal

O middleware global `logger` imprime o nome do projeto, data e horário, método HTTP e rota de cada requisição.

## Capturas de tela exigidas

Depois de executar os testes, salve as capturas reais do Thunder Client/Postman e do terminal dentro da pasta `prints/`. Inclua pelo menos:

1. Uma operação bem-sucedida com status 200 ou 201.
2. Cadastro de usuário com status 201 usando o integrante do projeto (ou o usuário já presente em `usuarios.json`).
3. Login bem-sucedido com status 200.
4. Middleware bloqueando uma requisição inválida com status 400.
5. Middleware `validarAnoPublicacao` bloqueando livro sem autor/ano com status 400.
6. Login inválido com status 401.
7. Terminal mostrando o nome Entrelinhas, data/hora, método e rota.

**Importante:** as capturas não são geradas automaticamente. Faça os testes e coloque as imagens reais nesta pasta antes de entregar.
