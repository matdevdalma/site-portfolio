// KIT CINEMA: efeitos compartilhados por todas as páginas.
// 1. Rolagem suave (Lenis)   2. Abertura do título   3. Conteúdo entrando ao rolar
// Também deixa ferramentas em window.cine para os scripts de cada página usarem
// (ex.: o cena-hero.js usa cine.lenis, cine.esperarBoot e cine.embaralhar).
// Depende de GSAP + ScrollTrigger + Lenis (CDN). Sem eles, a página aparece parada e completa.

(function () {
  const raiz = document.documentElement;
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const temMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const podeAnimar = !reduzir && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

  /* ---------- Ferramentas reaproveitáveis ---------- */

  // Texto que se "decodifica": letras sorteadas viram o texto certo da esquerda para a direita
  function embaralhar(el, duracao = 1000) {
    const final = el.textContent;
    const simbolos = '!<>-_/[]{}=+*^?#ABCDEFX0123456789';
    const inicio = performance.now();

    function quadro(agora) {
      const progresso = Math.min(1, (agora - inicio) / duracao); // 0 → 1
      const revelados = Math.floor(progresso * final.length);
      let texto = '';
      for (let i = 0; i < final.length; i++) {
        texto += i < revelados || final[i] === ' '
          ? final[i]
          : simbolos[Math.floor(Math.random() * simbolos.length)];
      }
      el.textContent = texto;
      if (progresso < 1) requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);
  }

  // Espera a tela de boot (do hud.js) começar a sumir. Promise = "me avisa quando terminar"
  function esperarBoot() {
    return new Promise((pronto) => {
      const boot = document.getElementById('boot');
      if (!boot || boot.hidden) return pronto();
      const vigia = new MutationObserver(() => {
        if (boot.classList.contains('saindo') || !boot.isConnected) {
          vigia.disconnect();
          pronto();
        }
      });
      vigia.observe(boot, { attributes: true, attributeFilter: ['class'] });
      vigia.observe(document.body, { childList: true });
    });
  }

  // Deixa tudo disponível para os outros scripts
  window.cine = { podeAnimar, reduzir, temMouse, lenis: null, embaralhar, esperarBoot };

  if (!podeAnimar) {
    raiz.classList.remove('cine'); // o CSS mostra tudo de volta
    return;
  }
  window.cineIniciado = true; // avisa o <head> que a animação assumiu
  gsap.registerPlugin(ScrollTrigger);

  try {
    /* ---------- 1. Rolagem suave ---------- */
    if (typeof Lenis !== 'undefined') {
      const lenis = new Lenis({ duration: 1.1 });
      lenis.on('scroll', ScrollTrigger.update);           // ScrollTrigger sabe onde o scroll está
      gsap.ticker.add((tempo) => lenis.raf(tempo * 1000)); // um só "relógio" para os dois
      gsap.ticker.lagSmoothing(0);
      window.cine.lenis = lenis;
    }

    /* ---------- 2. Abertura da página ---------- */
    const abertura = document.querySelector('.cine-abertura');
    if (abertura) {
      esperarBoot().then(() => {
        gsap.timeline({ defaults: { ease: 'expo.out' } })
          .fromTo(abertura.querySelectorAll('.cine-mascara > span'),
            { yPercent: 110, y: 0 },
            { yPercent: 0, duration: 1.2, stagger: 0.14 })
          .to(abertura.querySelector('.cine-regua'), { '--regua': 1, duration: 1.2, ease: 'expo.inOut' }, '-=0.9')
          .fromTo(abertura.querySelector('.cine-rotulo'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8 }, '-=1')
          // Quando o título está quase pronto, libera o resto da página
          .add(revelarAoRolar, '-=0.7');
      });
    }

    /* ---------- 3. Conteúdo entrando ao rolar ---------- */
    function revelarAoRolar() {
      const blocos = document.querySelectorAll('.pagina > :not(.cine-abertura)');
      blocos.forEach((bloco) => {
        // Painéis já têm "transition: transform" no CSS (inclinação no mouse).
        // Animar transform neles faria as duas coisas brigarem: neles, só opacidade.
        const temTransicao = getComputedStyle(bloco).transitionProperty.includes('transform');
        gsap.fromTo(bloco,
          { opacity: 0, y: temTransicao ? 0 : 40 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: 'power3.out',
            clearProps: 'transform', // ao terminar, devolve o transform para o CSS
            scrollTrigger: { trigger: bloco, start: 'top 88%', once: true }, // once: anima uma vez só
          });
      });
    }
  } catch (erro) {
    // Se algo der errado, a página não pode ficar invisível
    console.error('Kit cinema:', erro);
    raiz.classList.remove('cine');
  }
})();
