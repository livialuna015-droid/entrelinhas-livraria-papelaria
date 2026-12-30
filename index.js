const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const {
  verificarArquivo,
  validarId,
  validarProduto,
  validarAnoPublicacao,
  validarUsuario,
  validarLogin
} = require('./middlewares/validacoes');
const logger = require('./middlewares/logger');

const app = express();
const port = process.env.PORT || 3000;
const PASTA_DATA = path.join(__dirname, 'data');
const PRODUTOS = path.join(PASTA_DATA, 'produtos.json');
const USUARIOS = path.join(PASTA_DATA, 'usuarios.json');

function ler(arquivo) {
  return JSON.parse(fs.readFileSync(arquivo, 'utf-8'));
}

function salvar(arquivo, lista) {
  fs.writeFileSync(arquivo, JSON.stringify(lista, null, 2), 'utf-8');
}

function gerarId(lista) {
  return lista.length > 0 ? Math.max(...lista.map(item => item.id)) + 1 : 1;
}

// Middlewares globais: CORS, registro das requisições e leitura de JSON.
app.use(cors());
app.use(logger);
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

function montarProduto(id, dados) {
  const ehLivro = dados.categoria === 'Livro';
  return {
    id,
    nome: dados.nome.trim(),
    categoria: dados.categoria,
    preco: dados.preco,
    quantidade: dados.quantidade,
    autor: ehLivro ? dados.autor.trim() : null,
    anoPublicacao: ehLivro ? dados.anoPublicacao : null
  };
}

// GET /produtos - listar todos os produtos.
app.get('/produtos', verificarArquivo, (req, res) => {
  res.status(200).json(ler(PRODUTOS));
});

// GET /produtos/:id - buscar um produto pelo ID.
app.get('/produtos/:id', validarId, verificarArquivo, (req, res) => {
  const idBuscado = Number.parseInt(req.params.id, 10);
  const produto = ler(PRODUTOS).find(item => item.id === idBuscado);
  if (!produto) return res.status(404).json({ erro: 'Produto não encontrado' });
  res.status(200).json(produto);
});

// POST /produtos - cadastrar produto com ID automático e regra da livraria.
app.post('/produtos', validarProduto, validarAnoPublicacao, (req, res) => {
  const produtos = ler(PRODUTOS);
  const novoProduto = montarProduto(gerarId(produtos), req.body);
  produtos.push(novoProduto);
  salvar(PRODUTOS, produtos);
  res.status(201).json({ mensagem: 'Produto cadastrado!', produto: novoProduto });
});

// PUT /produtos/:id - substituir os dados de um produto existente.
app.put('/produtos/:id', validarId, validarProduto, validarAnoPublicacao, (req, res) => {
  const idBuscado = Number.parseInt(req.params.id, 10);
  const produtos = ler(PRODUTOS);
  const index = produtos.findIndex(item => item.id === idBuscado);
  if (index === -1) return res.status(404).json({ erro: 'Produto não encontrado' });

  produtos[index] = montarProduto(idBuscado, req.body);
  salvar(PRODUTOS, produtos);
  res.status(200).json({ mensagem: 'Produto atualizado!', produto: produtos[index] });
});

// DELETE /produtos/:id - excluir um produto existente.
app.delete('/produtos/:id', validarId, verificarArquivo, (req, res) => {
  const idBuscado = Number.parseInt(req.params.id, 10);
  const produtos = ler(PRODUTOS);
  const index = produtos.findIndex(item => item.id === idBuscado);
  if (index === -1) return res.status(404).json({ erro: 'Produto não encontrado' });

  produtos.splice(index, 1);
  salvar(PRODUTOS, produtos);
  res.status(204).send();
});

// POST /usuarios - cadastrar usuário e impedir e-mail repetido.
app.post('/usuarios', validarUsuario, (req, res) => {
  try {
    const nome = req.body.nome.trim();
    const email = req.body.email.trim().toLowerCase();
    const usuarios = ler(USUARIOS);

    if (usuarios.some(usuario => usuario.email.toLowerCase() === email)) {
      return res.status(409).json({ erro: 'E-mail já cadastrado' });
    }

    const novoUsuario = {
      id: gerarId(usuarios),
      nome,
      email,
      senha: req.body.senha
    };
    usuarios.push(novoUsuario);
    salvar(USUARIOS, usuarios);

    // A senha nunca é incluída na resposta.
    res.status(201).json({
      mensagem: 'Usuário cadastrado!',
      usuario: { id: novoUsuario.id, nome: novoUsuario.nome, email: novoUsuario.email }
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro interno ao salvar usuário' });
  }
});

// POST /login - conferir credenciais sem devolver a senha.
app.post('/login', validarLogin, (req, res) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const usuario = ler(USUARIOS).find(item =>
      item.email.toLowerCase() === email && item.senha === req.body.senha
    );

    if (!usuario) return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
    res.status(200).json({
      mensagem: 'Login realizado!',
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email }
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro interno ao realizar login' });
  }
});

// Tratamento de JSON inválido e de erros inesperados.
app.use((erro, req, res, next) => {
  if (res.headersSent) return next(erro);
  const status = erro.status || 500;
  res.status(status).json({ erro: status === 400 ? 'JSON inválido' : 'Erro interno do servidor' });
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});
