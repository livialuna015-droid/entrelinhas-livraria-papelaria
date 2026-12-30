# Entrelinhas - Livraria e Papelaria

Este projeto foi desenvolvido para a atividade de Desenvolvimento Web. Ele é uma API para uma livraria e papelaria, permitindo cadastrar, consultar, atualizar e excluir produtos, além de cadastrar usuários e fazer login.

## Integrante
- Lívia da Silva Luna

## Tecnologias utilizadas
- Node.js
- Express
- JavaScript
- JSON

## Rotas

**Produtos**
- GET `/produtos` – lista os produtos.
- GET `/produtos/:id` – busca um produto pelo ID.
- POST `/produtos` – cadastra um produto.
- PUT `/produtos/:id` – atualiza um produto.
- DELETE `/produtos/:id` – exclui um produto.

**Usuários**
- POST `/usuarios` – cadastra um usuário.
- POST `/login` – realiza o login.

## Middlewares
Foram utilizados middlewares para verificar os arquivos, validar IDs, validar produtos, conferir as informações dos usuários e validar o login. Também foi criado um middleware para verificar as informações específicas dos livros.

## Como executar

1. Instale as dependências com `npm install`.
2. Inicie o servidor com `node index.js`.
3. Acesse a API pelo endereço local indicado no terminal.
