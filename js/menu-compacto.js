// menu-compacto.js — no celular, o cabeçalho encolhe quando a página rola.
//
// Topo da página:   [ MD_ / última atualização ........ 🇧🇷●🇺🇸 ]
//                   [ ./início ./sobre mim ./projetos ...      ]
// Depois de rolar:  [ MD_ ........................ [☰] 🇧🇷●🇺🇸 ]   ← uma linha só
//                   o ☰ abre o menu embaixo, como uma gaveta
//
// O JS só cria o botão e liga/desliga classes; quem esconde e mostra é o CSS (idioma.css).
// Carregado ANTES do idioma.js, para o botão já existir quando os textos forem traduzidos.

(function () {
  const barra = document.querySelector('.barra-topo');
  const nav = barra && barra.querySelector('nav');
  const chave = barra && barra.querySelector('.chave-idioma');
  if (!barra || !nav || !chave) return;

  // Mesma largura em que o menu desce para a 2ª linha (idioma.css)
  const celular = window.matchMedia('(max-width: 70rem)');

  // Encolhe depois de 120px e só volta ao normal perto do topo (< 30px).
  // A folga entre os dois números evita o cabeçalho piscar quando a altura dele muda.
  const ENCOLHER = 120;
  const VOLTAR = 30;

  nav.id = nav.id || 'menu-principal';

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'botao-menu';
  botao.setAttribute('aria-expanded', 'false');
  botao.setAttribute('aria-controls', nav.id);
  botao.setAttribute('aria-label', 'Abrir menu');
  botao.dataset.i18nAria = 'comum.menu_abrir';
  botao.innerHTML = '<span aria-hidden="true"></span>'; // as 3 linhas vêm do CSS
  chave.before(botao);

  function abrir(sim) {
    barra.classList.toggle('menu-aberto', sim);
    botao.setAttribute('aria-expanded', String(sim));
  }

  function conferir() {
    const y = window.scrollY;
    const compacta = barra.classList.contains('compacta');
    if (!celular.matches) {
      if (compacta) { barra.classList.remove('compacta'); abrir(false); }
      return;
    }
    if (!compacta && y > ENCOLHER) barra.classList.add('compacta');
    else if (compacta && y < VOLTAR) { barra.classList.remove('compacta'); abrir(false); }
  }

  botao.addEventListener('click', () => abrir(!barra.classList.contains('menu-aberto')));

  // Fecha ao escolher um link, ao tocar fora ou com Esc
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('click', (e) => {
    if (barra.classList.contains('menu-aberto') && !barra.contains(e.target)) abrir(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && barra.classList.contains('menu-aberto')) {
      abrir(false);
      botao.focus();
    }
  });

  // rAF: no máximo uma conferência por quadro, mesmo com muitos eventos de scroll
  let pendente = false;
  window.addEventListener('scroll', () => {
    if (pendente) return;
    pendente = true;
    requestAnimationFrame(() => { pendente = false; conferir(); });
  }, { passive: true });
  celular.addEventListener('change', conferir);
  conferir();
})();
