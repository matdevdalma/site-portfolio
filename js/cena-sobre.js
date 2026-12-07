// CENA de "Sobre mim": a foto abre como cortina e flutua (parallax),
// os parágrafos entram um por um e o resumo "se decodifica".
// Usa as ferramentas do kit comum (js/cine.js).

(function () {
  const { podeAnimar, embaralhar, esperarBoot } = window.cine || {};
  if (!podeAnimar || !document.querySelector('.sobre')) return;

  function cena() {
    /* ---------- 1. Foto: cortina + parallax ---------- */
    const foto = document.querySelector('.sb-foto');
    if (foto) {
      // clip-path "inset(100% 0 0 0)" = recortada inteira; "inset(0% ...)" = aparece toda
      gsap.to(foto, {
        clipPath: 'inset(0% 0 0 0)',
        duration: 1.4,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: foto, start: 'top 85%', once: true },
      });
      // Enquanto a seção passa, a imagem desliza devagar dentro da moldura
      gsap.fromTo(foto.querySelector('img'), { yPercent: -6 }, {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: { trigger: '.sobre', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }

    /* ---------- 2. Parágrafos entrando um por um ---------- */
    document.querySelectorAll('.texto-longo p').forEach((p) => {
      gsap.fromTo(p, { opacity: 0, y: 24 }, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: p, start: 'top 90%', once: true },
      });
    });

    /* ---------- 3. Resumo se decodificando, item por item ---------- */
    const resumo = document.querySelector('.resumo');
    if (resumo) {
      ScrollTrigger.create({
        trigger: resumo,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          resumo.querySelectorAll('dd').forEach((dd, i) => {
            setTimeout(() => embaralhar(dd, 700), i * 120); // um depois do outro
          });
        },
      });
    }
  }

  // Espera o boot e a abertura do título (~0,9 s) antes de começar a cena
  esperarBoot().then(() => gsap.delayedCall(0.9, cena));
})();
