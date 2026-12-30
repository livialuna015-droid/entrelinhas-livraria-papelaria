const fs = require('fs');
const path = require('path');

const textoValido = valor => typeof valor === 'string' && valor.trim() !== '';
const responderErro = (res, mensagem) => res.status(400).json({ erro: mensagem });

function verificarArquivo(req, res, next) {
  const arquivo = path.join(__dirname, '..', 'data', 'produtos.json');
  try {
    if (!fs.existsSync(arquivo)) {
      return res.status(500).json({ erro: 'Arquivo produtos.json não encontrado' });
    }
    JSON.parse(fs.readFileSync(arquivo, 'utf-8'));
    next();
  } catch (erro) {
    return res.status(500).json({ erro: 'Não foi possível ler produtos.json' });
  }
}

function validarId(req, res, next) {
  if (!/^\d+$/.test(req.params.id)) {
    return responderErro(res, 'O ID deve ser numérico');
  }
  next();
}

function validarProduto(req, res, next) {
  const { nome, categoria, preco, quantidade } = req.body || {};

  if (!textoValido(nome)) return responderErro(res, 'O nome é obrigatório');
  if (!['Livro', 'Papelaria'].includes(categoria)) {
    return responderErro(res, 'A categoria deve ser Livro ou Papelaria');
  }
  if (typeof preco !== 'number' || !Number.isFinite(preco) || preco <= 0) {
    return responderErro(res, 'O preço deve ser um número maior que 0');
  }
  if (!Number.isInteger(quantidade) || quantidade < 0) {
    return responderErro(res, 'A quantidade deve ser um número inteiro igual ou maior que 0');
  }
  next();
}

// Regra de negócio da livraria: todo produto da categoria Livro precisa
// informar autor e ano de publicação válido. Itens de Papelaria não precisam.
function validarAnoPublicacao(req, res, next) {
  const { categoria, autor, anoPublicacao } = req.body || {};

  if (categoria === 'Livro') {
    const anoAtual = new Date().getFullYear();
    if (!textoValido(autor)) {
      return responderErro(res, 'Informe o autor do livro');
    }
    if (!Number.isInteger(anoPublicacao) || anoPublicacao < 1450 || anoPublicacao > anoAtual) {
      return responderErro(res, `O ano de publicação deve ser um número entre 1450 e ${anoAtual}`);
    }
  }
  next();
}

function validarUsuario(req, res, next) {
  const { nome, email, senha } = req.body || {};
  if (![nome, email, senha].every(textoValido)) {
    return responderErro(res, 'Nome, e-mail e senha são obrigatórios');
  }
  if (!email.includes('@')) return responderErro(res, 'O e-mail deve conter @');
  next();
}

function validarLogin(req, res, next) {
  const { email, senha } = req.body || {};
  if (![email, senha].every(textoValido)) {
    return responderErro(res, 'E-mail e senha são obrigatórios');
  }
  next();
}

module.exports = {
  verificarArquivo,
  validarId,
  validarProduto,
  validarAnoPublicacao,
  validarUsuario,
  validarLogin
};
