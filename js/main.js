// Monta os filtros e os cards de projeto a partir de data/projetos.json.
// Para adicionar um projeto, edite só o JSON e coloque o novo SEMPRE no fim da lista:
// a posição no arquivo é o número do card (projeto_01, projeto_02...).
// Usado em index.html (só os cards) e projetos.html (cards + filtros):
// se a página não tiver o elemento #filtros, os filtros são pulados.
//
// Idioma: os textos fixos dos cards estão em TEXTOS (abaixo). Os textos de cada projeto
// em inglês ficam no campo "en" do JSON. O idioma vem do <html lang>, que o idioma.js
// troca; quando ele avisa (evento "idioma"), os cards são montados de novo.
// Sem o idioma.js (páginas antigas), tudo continua em português.

const CAMINHO_DADOS = 'data/projetos.json';

const TEXTOS = {
  pt: {
    projeto: 'projeto', projetos: 'projetos',
    abrir: 'abrir projeto ↗', ver: 'ver projeto ↗', codigo: 'código ↗',
    tecnologias: 'Tecnologias', progresso: 'Progresso do projeto',
    detalhes: 'ver detalhes', problema: 'problema', solucao: 'solução', aprendizados: 'aprendizados',
    ia: 'como trabalhei com IA', eu: 'minha parte', fez: 'o que a IA fez', corrigi: 'o que encontrei e corrigi',
    vazio: '// nenhum projeto nesta categoria ainda.',
    erro: '// erro: não foi possível carregar os projetos.',
    categorias: { todos: 'todos', dados: 'dados', web: 'web', 'back-end': 'back-end', 'full-stack': 'full-stack' },
  },
  en: {
    projeto: 'project', projetos: 'projects',
    abrir: 'open project ↗', ver: 'view project ↗', codigo: 'code ↗',
    tecnologias: 'Technologies', progresso: 'Project progress',
    detalhes: 'see details', problema: 'problem', solucao: 'solution', aprendizados: 'what I learned',
    ia: 'how I worked with AI', eu: 'my part', fez: 'what the AI did', corrigi: 'what I found and fixed',
    vazio: '// no projects in this category yet.',
    erro: '// error: could not load the projects.',
    categorias: { todos: 'all', dados: 'data', web: 'web', 'back-end': 'back-end', 'full-stack': 'full-stack' },
  },
};

const filtrosEl = document.getElementById('filtros');
const contagemEl = document.getElementById('contagem');
const listaEl = document.getElementById('lista-projetos');

let todosProjetos = [];
let categoriaAtual = 'todos';

// Idioma atual ('pt' ou 'en'), lido do <html lang="...">
const idiomaPagina = () => (document.documentElement.lang.startsWith('en') ? 'en' : 'pt');
const txt = () => TEXTOS[idiomaPagina()];

// Pega um campo do projeto no idioma atual; se não houver tradução, usa o português.
// Ex.: campo(p, 'titulo') ou campo(p, 'ia', 'eu')
function campo(p, ...caminho) {
  const ler = (obj) => caminho.reduce((atual, chave) => atual?.[chave], obj);
  return (idiomaPagina() === 'en' && ler(p.en)) || ler(p);
}

// Servidores grátis (Render) dormem depois de 15 min parados e levam ~1 min para acordar.
// Quem abre a página de projetos já "cutuca" esses servidores em segundo plano: quando a pessoa
// clicar em "ver demo", a API provavelmente já está de pé. mode 'no-cors': não lemos a resposta,
// só queremos que o pedido chegue; qualquer erro é ignorado (é só um empurrãozinho).
function acordarServidores(projetos) {
  projetos.forEach((p) => {
    if (p.acordar) fetch(p.acordar, { mode: 'no-cors', cache: 'no-store' }).catch(() => {});
  });
}

async function carregarProjetos() {
  try {
    const resposta = await fetch(CAMINHO_DADOS, { cache: 'no-cache' }); // confere se mudou (projeto novo aparece na hora)
    // fetch não dá erro em 404 sozinho: é preciso checar resposta.ok
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

    const projetos = await resposta.json();
    // Guarda a posição original para o "// projeto_01" não mudar ao filtrar
    todosProjetos = projetos.map((projeto, i) => ({ ...projeto, numero: i + 1 }));
    acordarServidores(projetos);

    if (filtrosEl) {
      montarFiltros();
      ligarFiltros();
    }
    mostrarProjetos(categoriaAtual);
  } catch (erro) {
    console.error('Erro ao carregar projetos:', erro);
    listaEl.innerHTML = `<p class="aviso">${txt().erro}</p>`;
  }
}

function montarFiltros() {
  // Set remove categorias repetidas; só aparecem filtros que têm projeto
  const categorias = ['todos', ...new Set(todosProjetos.map((p) => p.categoria))];
  const nomes = txt().categorias;

  // data-categoria guarda o valor em português (é o que está no JSON); o texto do botão é traduzido
  filtrosEl.innerHTML = categorias
    .map((cat) => `<button type="button" data-categoria="${cat}" aria-pressed="${cat === categoriaAtual}">${nomes[cat] || cat}</button>`)
    .join('');
}

// Um único "ouvinte" no container em vez de um por botão (ligado uma vez só)
function ligarFiltros() {
  filtrosEl.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button');
    if (!botao) return;

    filtrosEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    botao.setAttribute('aria-pressed', 'true');
    categoriaAtual = botao.dataset.categoria;
    mostrarProjetos(categoriaAtual);
  });
}

function mostrarProjetos(categoria) {
  const filtrados = categoria === 'todos'
    ? todosProjetos
    : todosProjetos.filter((p) => p.categoria === categoria);

  const total = filtrados.length;
  contagemEl.textContent = `${total} ${total === 1 ? txt().projeto : txt().projetos}`;

  listaEl.innerHTML = total
    ? filtrados.map(criarCard).join('')
    : `<p class="aviso">${txt().vazio}</p>`;
}

// Atenção: innerHTML interpreta o texto como HTML. Aqui é seguro porque
// os dados vêm do seu próprio JSON; nunca faça isso com texto digitado por visitantes.
function criarCard(p) {
  const t = txt();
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
         <img src="${p.imagem}" alt="${campo(p, 'imagemAlt') || ''}" loading="lazy" width="800" height="450">
         <span class="card-tela-rotulo">${t.abrir}</span>
       </a>`
    : '';

  const tags = p.stack.map((tec) => `<li class="tag">${tec}</li>`).join('');

  const demo = p.demo ? `<a href="${p.demo}" ${abrirFora}>${t.ver}</a>` : '';
  const completo = progresso === 100 ? ' status-ok' : '';
  const rotulo = idiomaPagina() === 'en' ? 'project' : 'projeto';

  return `
    <article class="painel card">
      ${imagem}
      <p class="comentario" aria-hidden="true">// ${rotulo}_${numero}</p>
      <h3><a class="card-titulo" href="${destino}" ${abrirFora}>${campo(p, 'titulo')}</a></h3>
      <p class="card-descricao">${campo(p, 'descricao')}</p>

      <ul class="card-stack" aria-label="${t.tecnologias}">${tags}</ul>

      <div>
        <div class="barra" role="progressbar" aria-label="${t.progresso}"
             aria-valuenow="${progresso}" aria-valuemin="0" aria-valuemax="100">
          <div class="barra-preenchida" style="width: ${progresso}%"></div>
        </div>
        <p class="status-texto${completo}">${progresso}% · ${campo(p, 'status', 'texto')}</p>
      </div>

      <details>
        <summary>${t.detalhes}</summary>
        <dl>
          <dt>${t.problema}</dt>
          <dd>${campo(p, 'problema')}</dd>
          <dt>${t.solucao}</dt>
          <dd>${campo(p, 'solucao')}</dd>
          <dt>${t.aprendizados}</dt>
          <dd>${campo(p, 'aprendizados')}</dd>
        </dl>
      </details>

      ${criarBlocoIA(p)}

      <p class="card-links">
        ${demo}
        <a href="${p.github}" ${abrirFora}>${t.codigo}</a>
      </p>
    </article>
  `;
}

// "Como trabalhei com IA": minha parte, o que a IA fez e o que encontrei e corrigi.
// Se o projeto não tiver o campo "ia" no JSON, o bloco simplesmente não aparece.
function criarBlocoIA(p) {
  if (!p.ia) return '';
  const t = txt();
  return `
    <details class="card-ia">
      <summary>${t.ia}</summary>
      <dl>
        <dt>${t.eu}</dt>
        <dd>${campo(p, 'ia', 'eu')}</dd>
        <dt>${t.fez}</dt>
        <dd>${campo(p, 'ia', 'fez')}</dd>
        <dt>${t.corrigi}</dt>
        <dd>${campo(p, 'ia', 'corrigi')}</dd>
      </dl>
    </details>
  `;
}

// Trocou o idioma: refaz botões e cards (mantendo o filtro escolhido)
document.addEventListener('idioma', () => {
  if (!listaEl || !todosProjetos.length) return;
  if (filtrosEl) montarFiltros();
  mostrarProjetos(categoriaAtual);
});

// Só carrega se a página tiver onde mostrar os projetos
if (listaEl) carregarProjetos();
