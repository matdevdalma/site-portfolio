// Novo hero cinematográfico + carrossel de projetos no mesmo palco.
// Cena 1: abertura, texto "decodificando", luz no mouse.
// Cena 2: o palco fica preso (pin) e o scroll vertical move os projetos na horizontal.
// Depende de GSAP + ScrollTrigger + Lenis (CDN). Sem eles, tudo aparece parado e o
// carrossel vira uma fileira que rola de lado com o dedo/trackpad.

(function () {
  const raiz = document.documentElement;
  const hero = document.querySelector('.hc');
  if (!hero) return;

  // Ferramentas do kit comum (js/cine.js, carregado antes deste arquivo)
  const { podeAnimar, temMouse, embaralhar, esperarBoot } = window.cine;

  const trilho = document.getElementById('hcp-trilho');

  /* =========================================================
     A. Montar os slides a partir de data/projetos.json
     (acontece sempre, com ou sem animação)
     ========================================================= */
  // Textos fixos dos slides nos dois idiomas (os do projeto vêm do campo "en" do JSON)
  const TEXTOS = {
    pt: { projeto: 'projeto', de: 'de', ver: 'ver projeto ↗', codigo: 'código ↗', tecnologias: 'Tecnologias', progresso: 'Progresso do projeto', erro: '// erro: não foi possível carregar os projetos.', categorias: { dados: 'dados' } },
    en: { projeto: 'project', de: 'of', ver: 'view project ↗', codigo: 'code ↗', tecnologias: 'Technologies', progresso: 'Project progress', erro: '// error: could not load the projects.', categorias: { dados: 'data' } },
  };
  const emIngles = () => raiz.lang.startsWith('en');
  const txt = () => TEXTOS[emIngles() ? 'en' : 'pt'];
  // Campo do projeto no idioma atual; sem tradução, usa o português
  const campo = (p, chave) => (emIngles() && p.en?.[chave]) || p[chave];

  // O "esqueleto" do slide é montado uma vez só (as animações ficam presas a ele).
  // Os textos entram depois, em preencherSlide, que roda de novo a cada troca de idioma.
  // Atenção: innerHTML interpreta HTML. Seguro aqui porque o JSON é seu.
  function criarSlide(p) {
    const destino = p.demo || p.github;
    const fora = 'target="_blank" rel="noopener"';
    const progresso = Math.min(100, Math.max(0, Number(p.status.progresso) || 0));
    const tags = p.stack.slice(0, 5).map((t) => `<li class="tag">${t}</li>`).join('');
    const demo = p.demo ? `<a class="slide-demo" href="${p.demo}" ${fora}></a>` : '';

    return `
      <article class="slide" aria-roledescription="slide">
        <a class="slide-midia" href="${destino}" ${fora} tabindex="-1" aria-hidden="true">
          <img src="${p.imagem}" alt="" width="800" height="450" decoding="async">
        </a>
        <div class="slide-info">
          <p class="slide-rotulo"></p>
          <h3><a href="${destino}" ${fora}></a></h3>
          <p class="slide-desc"></p>
          <ul class="card-stack">${tags}</ul>
          <div>
            <div class="barra" role="progressbar"
                 aria-valuenow="${progresso}" aria-valuemin="0" aria-valuemax="100">
              <div class="barra-preenchida" style="width: ${progresso}%"></div>
            </div>
            <p class="status-texto${progresso === 100 ? ' status-ok' : ''}"></p>
          </div>
          <p class="card-links">${demo}<a class="slide-codigo" href="${p.github}" ${fora}></a></p>
        </div>
      </article>`;
  }

  // textContent: o texto entra como texto puro, nunca como HTML
  function preencherSlide(slide, p, i, total) {
    const t = txt();
    const numero = String(i + 1).padStart(2, '0');
    const progresso = Math.min(100, Math.max(0, Number(p.status.progresso) || 0));
    const status = (emIngles() && p.en?.status?.texto) || p.status.texto;

    slide.setAttribute('aria-label', `${numero} ${t.de} ${total}`);
    slide.querySelector('.slide-rotulo').textContent = `// ${t.projeto}_${numero} · ${t.categorias[p.categoria] || p.categoria}`;
    slide.querySelector('h3 a').textContent = campo(p, 'titulo');
    slide.querySelector('.slide-desc').textContent = campo(p, 'descricao');
    slide.querySelector('.card-stack').setAttribute('aria-label', t.tecnologias);
    slide.querySelector('.barra').setAttribute('aria-label', t.progresso);
    slide.querySelector('.status-texto').textContent = `${progresso}% · ${status}`;
    const demo = slide.querySelector('.slide-demo');
    if (demo) demo.textContent = t.ver;
    slide.querySelector('.slide-codigo').textContent = t.codigo;
  }

  let projetosCarregados = [];

  function traduzirSlides() {
    const slides = trilho.querySelectorAll('.slide');
    slides.forEach((s, i) => preencherSlide(s, projetosCarregados[i], i, slides.length));
  }

  async function montarSlides() {
    try {
      const resposta = await fetch('data/projetos.json', { cache: 'no-cache' }); // confere se mudou
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
      projetosCarregados = await resposta.json();
      trilho.innerHTML = projetosCarregados.map(criarSlide).join('');
      traduzirSlides();
      document.getElementById('hcp-total').textContent = String(projetosCarregados.length).padStart(2, '0');
      return [...trilho.querySelectorAll('.slide')];
    } catch (erro) {
      console.error('Erro ao carregar projetos:', erro);
      trilho.innerHTML = `<p class="aviso">${txt().erro}</p>`;
      return [];
    }
  }

  // Trocou o idioma (idioma.js): só os textos mudam, os slides continuam os mesmos
  document.addEventListener('idioma', () => {
    if (projetosCarregados.length) traduzirSlides();
  });

  const slidesProntos = montarSlides();

  // Sem animação: o cine.js já mostrou tudo; o carrossel nativo funciona pelo CSS
  if (!podeAnimar) return;
  // (Lenis, registerPlugin e o aviso "cineIniciado" agora ficam no cine.js)

  /* =========================================================
     B. CENA 1: abertura do hero
     ========================================================= */
  function abertura() {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo('.hc-moldura i',
        { opacity: 0, scale: 0.4 },
        { opacity: 1, scale: 1, duration: 0.6, stagger: 0.08 })
      .fromTo('.hc-mascara > span',
        { yPercent: 110, y: 0 },
        { yPercent: 0, duration: 1.2, stagger: 0.14 }, '-=0.3')
      .to('.hc-regua', { '--regua': 1, duration: 1.2, ease: 'expo.inOut' }, '-=0.9')
      .fromTo('.hc-revela',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out' }, '-=0.8')
      .add(() => embaralhar(hero.querySelector('[data-embaralhar]')), '<');
  }

  function luzNoMouse() {
    const luz = hero.querySelector('.hc-luz');
    gsap.set(luz, { xPercent: -50, yPercent: -50, x: hero.offsetWidth / 2, y: hero.offsetHeight * 0.4 });
    if (!temMouse) return;

    const irX = gsap.quickTo(luz, 'x', { duration: 1.2, ease: 'power3' });
    const irY = gsap.quickTo(luz, 'y', { duration: 1.2, ease: 'power3' });
    hero.addEventListener('pointermove', (e) => {
      const caixa = hero.getBoundingClientRect();
      irX(e.clientX - caixa.left);
      irY(e.clientY - caixa.top);
    });
  }

  /* =========================================================
     C. CENA 2: o carrossel cinematográfico (só no computador)
     ========================================================= */
  function palcoCinema(slides) {
    const n = slides.length;
    const imagens = slides.map((s) => s.querySelector('img'));
    const atualEl = document.getElementById('hcp-atual');
    const numeroEl = hero.querySelector('.hcp-numero');
    const barraEl = hero.querySelector('.hcp-progresso i');
    const rolarEl = hero.querySelector('.hc-rolar');
    const topo = document.querySelector('.barra-topo');
    let atual = -1;

    // Altura do cabeçalho fixo: o palco prende logo abaixo dele
    const medirTopo = () => raiz.style.setProperty('--topo-h', `${topo.offsetHeight}px`);
    medirTopo();
    ScrollTrigger.addEventListener('refreshInit', medirTopo);
    hero.classList.add('modo-cine');

    // Distância (em px) entre o centro do 1º slide e o centro do último
    const percurso = () =>
      (slides[n - 1].offsetLeft + slides[n - 1].offsetWidth / 2) -
      (slides[0].offsetLeft + slides[0].offsetWidth / 2);

    // A cada quadro: quanto mais longe do centro, menor, mais apagado e mais girado.
    // Só fazemos contas (sem medir a tela), para não travar.
    function focar() {
      const x = gsap.getProperty(trilho, 'x');
      const centro = trilho.clientWidth / 2;
      let maisPerto = 0;
      let menor = Infinity;

      slides.forEach((s, i) => {
        const meio = x + s.offsetLeft + s.offsetWidth / 2;
        const d = (meio - centro) / s.offsetWidth;     // 0 = no centro; ±1 = um slide ao lado
        const a = Math.min(Math.abs(d), 1);
        gsap.set(s, {
          scale: 1 - 0.18 * a,
          opacity: 1 - 0.65 * a,
          rotateY: gsap.utils.clamp(-20, 20, -d * 20),
        });
        // Parallax: a imagem anda um pouco mais devagar que a moldura
        gsap.set(imagens[i], { xPercent: gsap.utils.clamp(-8, 8, d * 8) });
        if (Math.abs(d) < menor) { menor = Math.abs(d); maisPerto = i; }
      });

      if (maisPerto !== atual) {
        atual = maisPerto;
        const texto = String(atual + 1).padStart(2, '0');
        atualEl.textContent = texto;
        numeroEl.textContent = texto;
        gsap.fromTo(numeroEl, { yPercent: 25, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out' });
      }
    }

    // A linha do tempo: 1 unidade para entrar + 1 unidade por slide + pausa no fim
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate: focar,
      scrollTrigger: {
        trigger: hero,
        pin: true,                                              // prende o palco
        start: () => `top ${topo.offsetHeight}px`,
        end: () => `+=${window.innerHeight * (1 + (n - 1) * 0.85)}`, // quanto scroll dura
        scrub: 1,                                               // segue o scroll com 1s de suavidade
        invalidateOnRefresh: true,                              // recalcula ao redimensionar
        onUpdate: (st) => {
          barraEl.style.transform = `scaleX(${st.progress})`;
          rolarEl.style.visibility = st.progress > 0.02 ? 'hidden' : '';
        },
      },
    });

    tl.to('.hc-titulo', { yPercent: -35, scale: 0.7, opacity: 0, duration: 0.8 }, 0)
      // (.hc-topo fica: a abertura já anima a opacidade dele, e duas animações no mesmo ponto brigam)
      .to('.hc-base, .hc-regua', { y: -60, opacity: 0, duration: 0.5 }, 0)
      .fromTo('.hc-projetos', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0.25)
      .fromTo(trilho, { x: () => trilho.clientWidth * 0.8 }, { x: 0, duration: 1, ease: 'power2.out' }, 0)
      .to(trilho, { x: () => -percurso(), duration: n - 1 })
      .to({}, { duration: 0.3 }); // respiro no último slide antes de soltar a tela

    focar();

    // Acessibilidade: quem navega com Tab "pula" para o slide focado
    function aoFocar(e) {
      const i = slides.findIndex((s) => s.contains(e.target));
      if (i < 0) return;
      const st = tl.scrollTrigger;
      const alvo = st.start + ((1 + i) / tl.duration()) * (st.end - st.start);
      const lenis = window.cine.lenis;
      lenis ? lenis.scrollTo(alvo, { immediate: true }) : window.scrollTo(0, alvo);
    }
    trilho.addEventListener('focusin', aoFocar);

    // Ao sair do computador (redimensionar), desfaz tudo
    return () => {
      trilho.removeEventListener('focusin', aoFocar);
      ScrollTrigger.removeEventListener('refreshInit', medirTopo);
      hero.classList.remove('modo-cine');
      rolarEl.style.visibility = '';
      gsap.set([...slides, ...imagens], { clearProps: 'all' });
    };
  }

  // Celular: sem prender a tela; o hero só se afasta ao rolar
  function saidaCelular() {
    gsap.timeline({ scrollTrigger: { trigger: hero, start: 0, end: '+=70%', scrub: true } })
      .to('.hc-titulo', { yPercent: -25, opacity: 0, ease: 'none' }, 0);
  }

  /* ---------- Ligando tudo ---------- */
  luzNoMouse();
  esperarBoot().then(abertura);

  slidesProntos.then((slides) => {
    // matchMedia do GSAP: cria e desfaz as animações sozinho quando a tela muda de tamanho
    const mm = gsap.matchMedia();
    mm.add('(min-width: 52rem)', () => (slides.length > 1 ? palcoCinema(slides) : undefined));
    mm.add('(max-width: 51.999rem)', saidaCelular);
  });
})();
