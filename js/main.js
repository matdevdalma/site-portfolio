// Monta os cards a partir de PROJETOS (js/projetos.js), cuida do filtro
// e das animações leves (luz que segue o mouse, cards que inclinam e aparecem ao rolar).

const NOMES_CATEGORIA = { sistema: 'Sistema', site: 'Site', dados: 'Dados' };
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

const grade = document.querySelector('#grade');
const filtros = document.querySelector('#filtros');

// ---------- Cards ----------

function criarCard(p) {
  const card = document.createElement('article');
  card.className = 'card';
  card.dataset.categoria = p.categoria;

  // O molde abaixo é fixo; os textos entram depois com textContent, então nada vira HTML sem querer.
  card.innerHTML = `
    <a class="card-imagem" target="_blank" rel="noopener">
      <img loading="lazy" width="1200" height="675">
    </a>
    <div class="card-corpo">
      <div class="card-topo">
        <span class="chip"></span>
      </div>
      <h3></h3>
      <p class="resumo"></p>
      <ul class="stack"></ul>
      <div class="card-botoes">
        <a class="botao botao-cheio" target="_blank" rel="noopener">Ver projeto</a>
        <a class="botao botao-linha" target="_blank" rel="noopener">Código</a>
      </div>
    </div>`;

  const img = card.querySelector('img');
  img.src = p.imagem;
  img.alt = p.imagemAlt;
  card.querySelector('.card-imagem').href = p.demo || p.github;
  card.querySelector('.card-imagem').setAttribute('aria-label', `Abrir ${p.titulo}`);
  card.querySelector('.chip').textContent = NOMES_CATEGORIA[p.categoria];
  card.querySelector('h3').textContent = p.titulo;
  card.querySelector('.resumo').textContent = p.resumo;

  if (p.andamento) {
    const tag = document.createElement('span');
    tag.className = 'andamento';
    tag.textContent = p.andamento;
    card.querySelector('.card-topo').append(tag);
  }

  const lista = card.querySelector('.stack');
  for (const tec of p.stack) {
    const li = document.createElement('li');
    li.textContent = tec;
    lista.append(li);
  }

  const [demo, codigo] = card.querySelectorAll('.card-botoes a');
  codigo.href = p.github;
  if (p.demo) {
    demo.href = p.demo;
  } else {
    // Sem site no ar: fica só um botão, que leva ao código.
    demo.remove();
    codigo.textContent = 'Ver código';
  }

  if (p.aviso) {
    const aviso = document.createElement('p');
    aviso.className = 'aviso';
    aviso.textContent = p.aviso;
    card.querySelector('.card-botoes').before(aviso);
  }

  // Projeto com servidor que dorme: acorda a API assim que a pessoa clica para abrir.
  if (p.acordar) {
    for (const link of card.querySelectorAll('a[href="' + p.demo + '"]')) {
      link.addEventListener('click', () => fetch(p.acordar, { mode: 'no-cors' }).catch(() => {}));
    }
  }

  inclinarNoMouse(card);
  return card;
}

grade.append(...PROJETOS.map(criarCard));

// ---------- Filtro ----------

function contar(categoria) {
  return categoria === 'todos'
    ? PROJETOS.length
    : PROJETOS.filter((p) => p.categoria === categoria).length;
}

for (const botao of filtros.querySelectorAll('button')) {
  botao.querySelector('.conta').textContent = contar(botao.dataset.filtro);
}

filtros.addEventListener('click', (e) => {
  const botao = e.target.closest('button');
  if (!botao) return;

  for (const b of filtros.querySelectorAll('button')) {
    b.setAttribute('aria-pressed', String(b === botao));
  }

  const escolhido = botao.dataset.filtro;
  const aplicar = () => {
    for (const card of grade.children) {
      card.hidden = escolhido !== 'todos' && card.dataset.categoria !== escolhido;
    }
  };

  // View Transitions faz os cards deslizarem para o novo lugar; sem ela, troca direto.
  if (document.startViewTransition && !semMovimento) document.startViewTransition(aplicar);
  else aplicar();
});

// ---------- Movimento ----------

// Luz do fundo segue o mouse (ou o dedo) através de duas variáveis CSS.
if (!semMovimento) {
  addEventListener('pointermove', (e) => {
    document.documentElement.style.setProperty('--luz-x', `${e.clientX}px`);
    document.documentElement.style.setProperty('--luz-y', `${e.clientY}px`);
  }, { passive: true });
}

// Card inclina um pouco na direção do mouse; só em telas com mouse.
function inclinarNoMouse(card) {
  if (semMovimento || !matchMedia('(hover: hover)').matches) return;
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.setProperty('--gx', `${-y * 5}deg`);
    card.style.setProperty('--gy', `${x * 5}deg`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--gx', '0deg');
    card.style.setProperty('--gy', '0deg');
  });
}

// Cards aparecem quando entram na tela ao rolar.
if (!semMovimento && 'IntersectionObserver' in window) {
  const obs = new IntersectionObserver((entradas) => {
    for (const ent of entradas) {
      if (ent.isIntersecting) {
        ent.target.classList.add('visivel');
        obs.unobserve(ent.target);
      }
    }
  }, { threshold: 0.12 });
  [...grade.children].forEach((card, i) => {
    card.style.setProperty('--atraso', `${(i % 3) * 80}ms`);
    card.classList.add('entrar');
    obs.observe(card);
  });
}

// Topo da página: a barra ganha fundo depois que a pessoa rola.
const topo = document.querySelector('.barra');
addEventListener('scroll', () => topo.classList.toggle('rolou', scrollY > 8), { passive: true });

document.querySelector('#ano').textContent = new Date().getFullYear();
