// idioma.js — liga a chavinha PT ⇄ EN e troca os textos da página.
// Precisa do traducoes.js carregado antes.
//
// 1. Decide o idioma inicial: o que a pessoa escolheu antes (localStorage);
//    se for a 1ª visita, o idioma do navegador (inglês → en; resto → pt)
// 2. Troca os textos marcados com data-i18n, data-i18n-html, data-i18n-aria e data-i18n-alt
// 3. Avisa os outros scripts com o evento "idioma", para eles refazerem o que criam
//    (cards de projeto, mensagens do laboratório, data da atualização...)
// Zerar a escolha: no Console, localStorage.removeItem('idioma') + F5.

(function () {
  const CHAVE = 'idioma';
  const T = window.TRADUCOES;
  if (!T) return;

  // localStorage pode estar bloqueado (aba anônima em alguns navegadores): try/catch
  function lerEscolha() {
    try { return localStorage.getItem(CHAVE); } catch { return null; }
  }
  function salvarEscolha(valor) {
    try { localStorage.setItem(CHAVE, valor); } catch { /* sem localStorage: só não lembra */ }
  }

  function idiomaInicial() {
    const salvo = lerEscolha();
    if (salvo === 'pt' || salvo === 'en') return salvo;
    return (navigator.language || 'pt').toLowerCase().startsWith('en') ? 'en' : 'pt';
  }

  // Título da aba e descrição originais (em português, direto do HTML)
  const meta = document.querySelector('meta[name="description"]');
  const original = { titulo: document.title, descricao: meta ? meta.content : '' };

  // Descrições em inglês (o português vem do próprio HTML)
  const DESCRICOES_EN = {
    hero: 'Portfolio of Matheus Dalmacio, a software development student focused on JavaScript and AI.',
    sobre: 'Who Matheus Dalmacio is: software development student, curious about the human mind, sushi chef and driver in Rio de Janeiro.',
    projetos: 'Projects by Matheus Dalmacio: a data dashboard for a blood center, a sushi sales site, a digital business card and a web security lab.',
    trajetoria: 'Education, studies and work experience of Matheus Dalmacio.',
    erros: 'Error lab: trigger real failures and see how the site handles each one.',
    contato: 'How to contact Matheus Dalmacio: email, LinkedIn and GitHub.',
  };

  let atual = 'pt';

  function aplicar(idioma) {
    atual = idioma;
    const textos = T[idioma];
    const raiz = document.documentElement;
    raiz.lang = idioma === 'en' ? 'en' : 'pt-BR';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = textos[el.dataset.i18n];
      if (v != null) el.textContent = v;
    });
    // innerHTML só com textos do nosso próprio traducoes.js (nunca com texto de visitante)
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const v = textos[el.dataset.i18nHtml];
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const v = textos[el.dataset.i18nAria];
      if (v != null) el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      const v = textos[el.dataset.i18nAlt];
      if (v != null) el.alt = v;
    });

    // Aba do navegador e descrição (o <body data-pagina="..."> diz qual página é)
    const pagina = document.body.dataset.pagina;
    document.title = (idioma === 'en' && textos[`${pagina}.aba`]) || original.titulo;
    if (meta) meta.content = (idioma === 'en' && DESCRICOES_EN[pagina]) || original.descricao;

    // A chavinha: aria-checked="true" = inglês ligado
    document.querySelectorAll('.chave-idioma').forEach((chave) => {
      chave.setAttribute('aria-checked', String(idioma === 'en'));
    });

    // Avisa quem cria texto por JavaScript
    document.dispatchEvent(new CustomEvent('idioma', { detail: { idioma } }));
  }

  // Ferramentas para os outros scripts
  window.idioma = {
    atual: () => atual,
    t: (chave) => T[atual][chave] ?? T.pt[chave] ?? chave,
  };

  document.addEventListener('click', (e) => {
    const chave = e.target.closest('.chave-idioma');
    if (!chave) return;
    const novo = atual === 'pt' ? 'en' : 'pt';
    salvarEscolha(novo);
    aplicar(novo);
  });

  aplicar(idiomaInicial());
})();
