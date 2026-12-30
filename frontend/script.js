const API_URL = '/produtos';
const formulario = document.getElementById('form-produto');
const campos = ['nome', 'categoria', 'preco', 'quantidade', 'autor', 'anoPublicacao'];
let idEditando = null;

function atualizarCamposDoLivro() {
  const ehLivro = document.getElementById('categoria').value === 'Livro';
  const grupo = document.getElementById('campos-livro');
  const autor = document.getElementById('autor');
  const ano = document.getElementById('anoPublicacao');
  grupo.hidden = !ehLivro;
  autor.required = ehLivro;
  ano.required = ehLivro;
}

function criarBotao(texto, acao, classe = '') {
  const botao = document.createElement('button');
  botao.textContent = texto;
  if (classe) botao.className = classe;
  botao.onclick = acao;
  return botao;
}

async function carregarProdutos() {
  try {
    const resposta = await fetch(API_URL);
    if (!resposta.ok) throw new Error(`Erro HTTP: ${resposta.status}`);
    const produtos = await resposta.json();
    const container = document.getElementById('lista-produtos');
    container.innerHTML = '';
    if (produtos.length === 0) {
      container.textContent = 'Nenhum produto cadastrado.';
      return;
    }

    produtos.forEach(produto => {
      const card = document.createElement('div');
      card.className = 'card';
      const titulo = document.createElement('h3');
      titulo.textContent = produto.nome;
      const texto = document.createElement('p');
      const detalheLivro = produto.categoria === 'Livro'
        ? ` | Autor: ${produto.autor} | Publicação: ${produto.anoPublicacao}`
        : '';
      texto.textContent = `${produto.categoria} | R$ ${produto.preco.toFixed(2)} | Estoque: ${produto.quantidade}${detalheLivro}`;
      card.append(titulo, texto,
        criarBotao('Editar', () => editar(produto)),
        criarBotao('Excluir', () => excluir(produto.id), 'secundario'));
      container.appendChild(card);
    });
  } catch (erro) {
    console.error('Erro ao carregar produtos:', erro);
    document.getElementById('lista-produtos').textContent = 'Não foi possível carregar os produtos.';
  }
}

function editar(produto) {
  idEditando = produto.id;
  campos.forEach(campo => {
    const valor = produto[campo];
    document.getElementById(campo).value = valor ?? '';
  });
  atualizarCamposDoLivro();
  document.getElementById('titulo-form').textContent = 'Editar produto';
  document.getElementById('cancelar').hidden = false;
  formulario.scrollIntoView({ behavior: 'smooth' });
}

function limparFormulario() {
  idEditando = null;
  formulario.reset();
  atualizarCamposDoLivro();
  document.getElementById('titulo-form').textContent = 'Cadastrar produto';
  document.getElementById('cancelar').hidden = true;
}

async function excluir(id) {
  if (!confirm('Deseja realmente excluir este produto?')) return;
  const resposta = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  if (!resposta.ok) {
    const erro = await resposta.json();
    alert(erro.erro || 'Não foi possível excluir.');
    return;
  }
  carregarProdutos();
}

formulario.addEventListener('submit', async evento => {
  evento.preventDefault();
  const dados = {};
  campos.forEach(campo => dados[campo] = document.getElementById(campo).value);
  dados.preco = Number.parseFloat(dados.preco);
  dados.quantidade = Number.parseInt(dados.quantidade, 10);

  if (dados.categoria === 'Livro') {
    dados.anoPublicacao = Number.parseInt(dados.anoPublicacao, 10);
  } else {
    dados.autor = null;
    dados.anoPublicacao = null;
  }

  const resposta = await fetch(idEditando ? `${API_URL}/${idEditando}` : API_URL, {
    method: idEditando ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });

  if (!resposta.ok) {
    const erro = await resposta.json();
    document.getElementById('mensagem').textContent = erro.erro || 'Não foi possível salvar.';
    return;
  }

  document.getElementById('mensagem').textContent = 'Produto salvo com sucesso!';
  limparFormulario();
  carregarProdutos();
});

document.getElementById('categoria').addEventListener('change', atualizarCamposDoLivro);
document.getElementById('cancelar').addEventListener('click', limparFormulario);
atualizarCamposDoLivro();
carregarProdutos();
