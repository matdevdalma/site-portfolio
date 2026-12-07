// CENA de "Projetos": a contagem sobe de 0 até o total, os cards entram em sequência
// e, ao filtrar, os que continuam DESLIZAM até o novo lugar (plugin Flip do GSAP).
// Não muda o main.js: só observa o que ele faz e anima por cima.

(function () {
  const { podeAnimar } = window.cine || {};
  const lista = document.getElementById('lista-projetos');
  const filtros = document.getElementById('filtros');
  const contagem = document.getElementById('contagem');
  if (!podeAnimar || !lista) return;

  const temFlip = typeof Flip !== 'undefined';
  if (temFlip) gsap.registerPlugin(Flip);

  const cards = () => [...lista.querySelectorAll('.card')];
  // O main.js recria os cards a cada filtro. Para o Flip saber que o card novo
  // "é o mesmo" do antigo, damos a cada um uma identidade: o título do projeto.
  const marcar = () => cards().forEach((c) => {
    c.dataset.flipId = c.querySelector('h3').textContent.trim();
  });

  /* ---------- 1. Contagem animada ---------- */
  let numeroAtual = 0;
  function contar(ate) {
    const contador = { n: numeroAtual };
    // aria-live desligado durante a contagem: o leitor de tela não lê "1, 2, 3..."
    contagem.setAttribute('aria-live', 'off');
    gsap.to(contador, {
      n: ate,
      duration: 0.9,
      ease: 'power2.out',
      onUpdate: () => {
        const n = Math.round(contador.n);
        contagem.textContent = `${n} ${n === 1 ? 'projeto' : 'projetos'}`;
      },
      onComplete: () => contagem.setAttribute('aria-live', 'polite'),
    });
    numeroAtual = ate;
  }

  /* ---------- 2. Primeira aparição: cards em sequência ---------- */
  function entrada() {
    lista.classList.add('sem-transicao');
    gsap.set(cards(), { opacity: 0 });
    // Espera o boot e a abertura do título; aí os cards sobem um a um
    window.cine.esperarBoot().then(() => gsap.fromTo(cards(), { opacity: 0, y: 50 }, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.12, // um card a cada 0,12 s
      delay: 1.1,
      onComplete: () => {
        lista.classList.remove('sem-transicao');
        gsap.set(cards(), { clearProps: 'transform' }); // devolve o transform ao CSS
      },
    }));
  }

  /* ---------- 3. Ao filtrar: Flip ---------- */
  let estado = null; // "foto" de onde cada card estava antes do filtro

  // capture: true = este ouvinte roda ANTES do main.js trocar os cards
  filtros.addEventListener('click', (e) => {
    if (!temFlip || !e.target.closest('button')) return;
    marcar();
    estado = Flip.getState(cards());
  }, true);

  function reorganizar() {
    marcar();
    lista.classList.add('sem-transicao');
    Flip.from(estado, {
      targets: cards(),
      duration: 0.8,
      ease: 'expo.inOut',
      stagger: 0.04,
      absolute: true, // durante a animação os cards "flutuam", sem empurrar a grade
      // Cards que não existiam antes (voltaram com o filtro) surgem crescendo
      onEnter: (novos) => gsap.fromTo(novos, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.25 }),
      onComplete: () => {
        lista.classList.remove('sem-transicao');
        gsap.set(cards(), { clearProps: 'transform,opacity' });
      },
    });
    estado = null;
  }

  /* ---------- Vigia: reage toda vez que o main.js troca os cards ---------- */
  let primeiraVez = true;
  new MutationObserver(() => {
    const total = cards().length;
    if (primeiraVez && total) {
      primeiraVez = false;
      marcar();
      entrada();
      contar(total);
    } else if (estado) {
      reorganizar();
      contar(total);
    }
  }).observe(lista, { childList: true });
})();
