// CENA da 404: o glitch e a estática são CSS. Aqui o JS só faz a entrada:
// o "404" liga como uma TV velha (estica e acende) e o título se decodifica.

(function () {
  const { podeAnimar, embaralhar, esperarBoot } = window.cine || {};
  const codigo = document.querySelector('.erro-404 .codigo');
  if (!podeAnimar || !codigo) return;

  esperarBoot().then(() => {
    gsap.timeline()
      // TV ligando: uma linha fina que abre na vertical
      .fromTo(codigo, { scaleY: 0.02, scaleX: 1.3, opacity: 0 }, { scaleY: 0.02, scaleX: 1, opacity: 1, duration: 0.25, ease: 'power2.out' })
      .to(codigo, { scaleY: 1, duration: 0.5, ease: 'expo.out' })
      .add(() => embaralhar(document.querySelector('.erro-404 h1'), 900), '-=0.3');
  });
})();
