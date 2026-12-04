// Monta os filtros e os cards de projeto a partir de data/projetos.json.
// Para adicionar um projeto, edite só o JSON.

const CAMINHO_DADOS = 'data/projetos.json';

const filtrosEl = document.getElementById('filtros');
const contagemEl = document.getElementById('contagem');
const listaEl = document.getElementById('lista-projetos');

let todosProjetos = [];

async function carregarProjetos() {
  try {
    const resposta = await fetch(CAMINHO_DADOS);
    // fetch não dá erro em 404 sozinho: é preciso checar resposta.ok
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

    const projetos = await resposta.json();
    // Guarda a posição original para o "// projeto_01" não mudar ao filtrar
    todosProjetos = projetos.map((projeto, i) => ({ ...projeto, numero: i + 1 }));

    montarFiltros();
    mostrarProjetos('todos');
  } catch (erro) {
    console.error('Erro ao carregar projetos:', erro);
    listaEl.innerHTML = '<p class="aviso">// erro: não foi possível carregar os projetos.</p>';
  }
}

function montarFiltros() {
  // Set remove categorias repetidas; só aparecem filtros que têm projeto
  const categorias = ['todos', ...new Set(todosProjetos.map((p) => p.categoria))];

  filtrosEl.innerHTML = categorias
    .map((cat) => `<button type="button" data-categoria="${cat}" aria-pressed="${cat === 'todos'}">${cat}</button>`)
    .join('');

  // Um único "ouvinte" no container em vez de um por botão
  filtrosEl.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button');
    if (!botao) return;

    filtrosEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    botao.setAttribute('aria-pressed', 'true');
    mostrarProjetos(botao.dataset.categoria);
  });
}

function mostrarProjetos(categoria) {
  const filtrados = categoria === 'todos'
    ? todosProjetos
    : todosProjetos.filter((p) => p.categoria === categoria);

  const total = filtrados.length;
  contagemEl.textContent = `${total} ${total === 1 ? 'projeto' : 'projetos'}`;

  listaEl.innerHTML = total
    ? filtrados.map(criarCard).join('')
    : '<p class="aviso">// nenhum projeto nesta categoria ainda.</p>';
}

// Atenção: innerHTML interpreta o texto como HTML. Aqui é seguro porque
// os dados vêm do seu próprio JSON; nunca faça isso com texto digitado por visitantes.
function criarCard(p) {
  const numero = String(p.numero).padStart(2, '0');
  const progresso = Math.min(100, Math.max(0, Number(p.status.progresso) || 0));

  const imagem = p.imagem
    ? `<img class="card-imagem" src="${p.imagem}" alt="${p.imagemAlt || ''}" loading="lazy">`
    : '';

  const tags = p.stack.map((tec) => `<li class="tag">${tec}</li>`).join('');

  const demo = p.demo ? `<a href="${p.demo}">demo ↗</a>` : '';

  return `
    <article class="card">
      ${imagem}
      <p class="comentario" aria-hidden="true">// projeto_${numero}</p>
      <h3>${p.titulo}</h3>
      <p class="card-descricao">${p.descricao}</p>

      <ul class="card-stack" aria-label="Tecnologias">${tags}</ul>

      <div>
        <div class="barra" role="progressbar" aria-label="Progresso do projeto"
             aria-valuenow="${progresso}" aria-valuemin="0" aria-valuemax="100">
          <div class="barra-preenchida" style="width: ${progresso}%"></div>
        </div>
        <p class="status-texto">${progresso}% · ${p.status.texto}</p>
      </div>

      <details>
        <summary>ver detalhes</summary>
        <dl>
          <dt>problema</dt>
          <dd>${p.problema}</dd>
          <dt>solução</dt>
          <dd>${p.solucao}</dd>
          <dt>aprendizados</dt>
          <dd>${p.aprendizados}</dd>
        </dl>
      </details>

      <p class="card-links">
        <a href="${p.github}">github ↗</a>
        ${demo}
      </p>
    </article>
  `;
}

carregarProjetos();
