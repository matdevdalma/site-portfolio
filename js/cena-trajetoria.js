// CENA de "Estudos e trabalhos": a linha do tempo se desenha conforme o scroll,
// cada experiência acende quando a linha chega nela e o ano grande (à esquerda) troca.
// Usa as ferramentas do kit comum (js/cine.js): podeAnimar e embaralhar.

(function () {
  const { podeAnimar, embaralhar } = window.cine || {};
  const trilho = document.querySelector('.tl-trilho');
  if (!podeAnimar || !trilho) return; // sem animação, o CSS já mostra tudo aceso

  const itens = [...trilho.querySelectorAll('.linha-tempo > li')];
  const progresso = trilho.querySelector('.tl-progresso');
  const anoEl = document.getElementById('tl-ano');
  const detalheEl = document.getElementById('tl-detalhe');
  const total = String(itens.length).padStart(2, '0');

  // A "frente" da linha fica a 65% da altura da tela. Tudo usa o mesmo ponto,
  // assim o item acende exatamente quando a ponta da linha encosta nele.
  const FRENTE = 'top 65%';

  /* ---------- 1. A linha cresce junto com o scroll ---------- */
  gsap.fromTo(progresso, { scaleY: 0 }, {
    scaleY: 1,
    ease: 'none',
    scrollTrigger: { trigger: trilho, start: FRENTE, end: 'bottom 65%', scrub: true },
  });

  /* ---------- 2. Acender itens e trocar o ano ---------- */
  let atual = -1;

  function mostrar(i) {
    if (i === atual) return;
    atual = i;

    // Tudo que a linha já passou fica aceso; o item atual ganha destaque
    itens.forEach((li, j) => {
      li.classList.toggle('ativo', j <= i);
      li.classList.toggle('atual', j === i);
    });

    const indice = Math.max(i, 0);
    const periodo = itens[indice].querySelector('.periodo').textContent.trim(); // "2018 – 2020"
    const inicio = periodo.split('–')[0].trim();                               // "2018"

    // Só anima o ano grande se ele mudou ("atual" → "atual" não precisa)
    if (anoEl.textContent !== inicio) {
      anoEl.textContent = inicio;
      gsap.fromTo(anoEl, { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' });
    }
    detalheEl.textContent = `${periodo} · ${String(indice + 1).padStart(2, '0')} / ${total}`;
    embaralhar(detalheEl, 500);
  }

  // Trocou o idioma: "atual" virou "current" no HTML. Refaz o ano grande e o rótulo
  // (atual = NaN força o mostrar() a rodar mesmo sendo o mesmo item)
  document.addEventListener('idioma', () => {
    const item = atual;
    atual = NaN;
    mostrar(item);
  });

  // Um "sensor" por item: ao descer, acende; ao subir de volta, apaga
  itens.forEach((li, i) => {
    ScrollTrigger.create({
      trigger: li,
      start: FRENTE,
      onEnter: () => mostrar(i),
      onLeaveBack: () => mostrar(i - 1),
    });
  });
})();
