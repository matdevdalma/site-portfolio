// CENA do "Laboratório de erros": clima de sala de controle.
// 1. Os testes entram em sequência, "escaneados" de cima para baixo
// 2. O placar pulsa quando um número muda
// 3. Erro disparado = glitch no resultado + faixa vermelha varrendo a tela
// 4. Linhas novas do console deslizam para dentro
// Não muda o erros.js: só observa o que ele faz (MutationObserver) e anima por cima.

(function () {
  const { podeAnimar, esperarBoot } = window.cine || {};
  if (!podeAnimar || !document.querySelector('.grade-lab')) return;

  /* ---------- 1. Testes entrando em sequência ---------- */
  function entrada() {
    // batch: junta os itens que entram na tela juntos e anima em grupo
    ScrollTrigger.batch('.grade-lab > *', {
      start: 'top 90%',
      once: true,
      onEnter: (itens) => gsap.fromTo(itens,
        { opacity: 0, clipPath: 'inset(0 0 100% 0)' },  // recortado: só a borda de cima
        {
          opacity: 1,
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.9,
          ease: 'expo.out',
          stagger: 0.12,
          clearProps: 'clipPath', // ao terminar, tira o recorte (as cantoneiras voltam)
        }),
    });
  }
  esperarBoot().then(() => gsap.delayedCall(0.9, entrada));

  /* ---------- 2. Placar pulsando ---------- */
  document.querySelectorAll('.placar dd').forEach((dd) => {
    let ultimo = dd.textContent;
    new MutationObserver(() => {
      // O erros.js reescreve os três números a cada teste: só pulsa o que mudou
      if (dd.textContent === ultimo) return;
      ultimo = dd.textContent;
      gsap.fromTo(dd,
        { scale: 1.35, textShadow: '0 0 24px rgba(63, 216, 255, 0.9)' },
        { scale: 1, textShadow: '0 0 0px rgba(63, 216, 255, 0)', duration: 0.6, ease: 'expo.out' });
    }).observe(dd, { childList: true, characterData: true, subtree: true });
  });

  /* ---------- 3. Glitch quando um erro aparece ---------- */
  const alerta = document.createElement('div');
  alerta.className = 'er-alerta';
  alerta.setAttribute('aria-hidden', 'true');
  document.body.append(alerta);

  let ultimoGlitch = 0;
  function glitch(saida) {
    const agora = performance.now();
    if (agora - ultimoGlitch < 400) return; // evita glitch em cima de glitch
    ultimoGlitch = agora;

    // Truque para reiniciar uma animação CSS: tira a classe, força o navegador
    // a recalcular (offsetWidth) e põe de novo
    saida.classList.remove('er-glitch');
    void saida.offsetWidth;
    saida.classList.add('er-glitch');

    gsap.fromTo(alerta, { opacity: 1, yPercent: -60 }, { opacity: 0, yPercent: 60, duration: 0.6, ease: 'power2.in' });
  }

  document.querySelectorAll('.lab-saida').forEach((saida) => {
    new MutationObserver(() => {
      if (saida.classList.contains('lab-erro')) glitch(saida);
    }).observe(saida, { attributes: true, attributeFilter: ['class'], childList: true });
  });

  /* ---------- 4. Console: linhas novas deslizam ---------- */
  const consoleLista = document.getElementById('console-lista');
  if (consoleLista) {
    new MutationObserver((mudancas) => {
      mudancas.forEach((m) => m.addedNodes.forEach((no) => {
        if (no.nodeType === 1) gsap.from(no, { x: -16, opacity: 0, duration: 0.4, ease: 'power3.out' });
      }));
    }).observe(consoleLista, { childList: true });
  }
})();
