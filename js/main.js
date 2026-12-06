// Monta os filtros e os cards de projeto a partir de data/projetos.json.
// Para adicionar um projeto, edite só o JSON e coloque o novo SEMPRE no fim da lista:
// a posição no arquivo é o número do card (projeto_01, projeto_02...).
// Usado em index.html (só os cards) e projetos.html (cards + filtros):
// se a página não tiver o elemento #filtros, os filtros são pulados.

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

    if (filtrosEl) montarFiltros();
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

  // Para onde o card leva: o projeto publicado; se não houver, o repositório
  const destino = p.demo || p.github;
  // target="_blank" abre em outra aba (o visitante não perde o portfólio);
  // rel="noopener" impede a página aberta de controlar esta aba
  const abrirFora = 'target="_blank" rel="noopener"';

  // A "mini tela" também é um link para o projeto. tabindex="-1" e aria-hidden:
  // o título já leva ao mesmo lugar, então teclado e leitor de tela não passam duas vezes
  const imagem = p.imagem
    ? `<a class="card-tela" href="${destino}" ${abrirFora} tabindex="-1" aria-hidden="true">
         <img src="${p.imagem}" alt="${p.imagemAlt || ''}" loading="lazy" width="800" height="450">
         <span class="card-tela-rotulo">abrir projeto ↗</span>
       </a>`
    : '';

  const tags = p.stack.map((tec) => `<li class="tag">${tec}</li>`).join('');

  const demo = p.demo ? `<a href="${p.demo}" ${abrirFora}>ver projeto ↗</a>` : '';
  const completo = progresso === 100 ? ' status-ok' : '';

  return `
    <article class="painel card">
      ${imagem}
      <p class="comentario" aria-hidden="true">// projeto_${numero}</p>
      <h3><a class="card-titulo" href="${destino}" ${abrirFora}>${p.titulo}</a></h3>
      <p class="card-descricao">${p.descricao}</p>

      <ul class="card-stack" aria-label="Tecnologias">${tags}</ul>

      <div>
        <div class="barra" role="progressbar" aria-label="Progresso do projeto"
             aria-valuenow="${progresso}" aria-valuemin="0" aria-valuemax="100">
          <div class="barra-preenchida" style="width: ${progresso}%"></div>
        </div>
        <p class="status-texto${completo}">${progresso}% · ${p.status.texto}</p>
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

      ${criarBlocoIA(p.ia)}

      <p class="card-links">
        ${demo}
        <a href="${p.github}" ${abrirFora}>código ↗</a>
      </p>
    </article>
  `;
}

// "Como trabalhei com IA": minha parte, o que a IA fez e o que encontrei e corrigi.
// Se o projeto não tiver o campo "ia" no JSON, o bloco simplesmente não aparece.
function criarBlocoIA(ia) {
  if (!ia) return '';
  return `
    <details class="card-ia">
      <summary>como trabalhei com IA</summary>
      <dl>
        <dt>minha parte</dt>
        <dd>${ia.eu}</dd>
        <dt>o que a IA fez</dt>
        <dd>${ia.fez}</dd>
        <dt>o que encontrei e corrigi</dt>
        <dd>${ia.corrigi}</dd>
      </dl>
    </details>
  `;
}

// Só carrega se a página tiver onde mostrar os projetos
if (listaEl) carregarProjetos();
