// CENA de "Contato": final de filme.
// 1. Os cards entram em sequência e os rótulos se decodificam
// 2. Cards "magnéticos": puxam levemente na direção do cursor
// 3. Letreiro gigante correndo sem parar, que acelera quando você rola

(function () {
  const { podeAnimar, temMouse, embaralhar, esperarBoot } = window.cine || {};
  if (!podeAnimar || !document.querySelector('.contatos')) return;

  /* ---------- 1. Entrada dos cards ---------- */
  esperarBoot().then(() => gsap.delayedCall(0.9, () => {
    ScrollTrigger.batch('.contatos > li', {
      start: 'top 90%',
      once: true,
      onEnter: (itens) => {
        gsap.fromTo(itens, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12 });
        itens.forEach((li, i) => setTimeout(() => embaralhar(li.querySelector('.rotulo'), 600), i * 120));
      },
    });
  }));

  /* ---------- 2. Ímã ---------- */
  // Só com mouse: no celular não existe "cursor perto"
  if (temMouse) {
    const FORCA = 14; // px que o card anda no máximo
    document.querySelectorAll('.contato').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;  // -0,5 (esquerda) a 0,5 (direita)
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--mag-x', `${x * FORCA}px`);
        card.style.setProperty('--mag-y', `${y * FORCA}px`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--mag-x', '0px');
        card.style.setProperty('--mag-y', '0px');
      });
    });
  }

  /* ---------- 3. Letreiro sem fim ---------- */
  const trilha = document.querySelector('.ct-trilha');
  if (trilha) {
    // O texto está duplicado: andar -50% leva a 2ª cópia exatamente onde a 1ª estava.
    // repeat: -1 = repete para sempre, e o "pulo" de volta fica invisível
    const loop = gsap.to(trilha, { xPercent: -50, ease: 'none', duration: 20, repeat: -1 });

    // Velocidade do scroll vira velocidade do letreiro (timeScale = "acelerador")
    ScrollTrigger.create({
      onUpdate: (st) => {
        const turbo = 1 + Math.min(Math.abs(st.getVelocity()) / 250, 6);
        gsap.to(loop, {
          timeScale: turbo,
          duration: 0.2,
          overwrite: true,
          onComplete: () => gsap.to(loop, { timeScale: 1, duration: 1.2 }), // desacelera devagar
        });
      },
    });
  }
})();
