// Assistente de IA do portfólio, com a mascote "Sinapse" (um neurônio holográfico).
// O navegador NÃO fala direto com o Claude: ele chama a função em api/assistente.js
// (hospedada na Vercel), que guarda a chave da API em segredo.

// Endereço da função na Vercel. Vazio = assistente desligado (a mascote nem aparece).
// Depois de publicar na Vercel, cole aqui algo como:
// 'https://site-portfolio-seunome.vercel.app/api/assistente'
const ENDPOINT_ASSISTENTE = '';

// Modo demonstração: com o endereço vazio, abra qualquer página com ?demo-assistente
// no final do link para ver a mascote e a janela funcionando (respostas fixas, sem IA).
const MODO_DEMO = !ENDPOINT_ASSISTENTE && new URLSearchParams(location.search).has('demo-assistente');

const NOME = 'Sinapse';
const LIMITE_CARACTERES = 500;
const LIMITE_PERGUNTAS = 5;                 // por visitante, a cada 24 horas
const JANELA_MS = 24 * 60 * 60 * 1000;
const TEMPO_LIMITE_MS = 30000;              // desiste depois de 30s sem resposta
const CHAVE_CONTADOR = MODO_DEMO ? 'sinapseDemo' : 'sinapsePerguntas';

const SUGESTOES = [
  'Quais projetos ele já fez?',
  'Como ele usa IA no desenvolvimento?',
  'Que tecnologias ele estuda?',
];

// ---------- Mascote em SVG (desenhada em código, sem imagem externa) ----------
// Corpo redondo (o "soma" do neurônio), dendritos com pontinhas e um rosto simples.
function svgSinapse(classe) {
  return `
    <svg class="${classe}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="sinapse-corpo-${classe}" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stop-color="#b8f1ff"/>
          <stop offset="55%" stop-color="#3fd8ff"/>
          <stop offset="100%" stop-color="#1689ad"/>
        </radialGradient>
      </defs>
      <g class="sinapse-dendritos" stroke="#3fd8ff" stroke-width="3" stroke-linecap="round" fill="none">
        <path d="M38 36 Q28 24 16 20"/>
        <path d="M62 36 Q70 22 84 18"/>
        <path d="M30 56 Q18 58 8 50"/>
        <path d="M70 58 Q82 62 92 54"/>
        <path d="M42 74 Q38 86 28 92"/>
        <path d="M60 74 Q66 86 76 90"/>
      </g>
      <g class="sinapse-pontas" fill="#b8f1ff">
        <circle cx="16" cy="20" r="4"/><circle cx="84" cy="18" r="4"/>
        <circle cx="8" cy="50" r="4"/><circle cx="92" cy="54" r="4"/>
        <circle cx="28" cy="92" r="4"/><circle cx="76" cy="90" r="4"/>
      </g>
      <circle cx="50" cy="54" r="25" fill="url(#sinapse-corpo-${classe})" stroke="#e6f1f7" stroke-width="1.5"/>
      <g class="sinapse-olhos" fill="#05080d">
        <ellipse cx="41" cy="51" rx="3.6" ry="5"/>
        <ellipse cx="59" cy="51" rx="3.6" ry="5"/>
      </g>
      <circle cx="42.3" cy="49" r="1.2" fill="#fff"/><circle cx="60.3" cy="49" r="1.2" fill="#fff"/>
      <path d="M43 62 Q50 68 57 62" stroke="#05080d" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    </svg>`;
}

// ---------- Contador de perguntas (guardado no navegador) ----------
function perguntasRecentes() {
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE_CONTADOR) || '[]');
    return lista.filter((t) => Date.now() - t < JANELA_MS);
  } catch {
    return []; // dado corrompido no navegador: recomeça a contagem
  }
}
function registrarPergunta() {
  const lista = perguntasRecentes();
  lista.push(Date.now());
  localStorage.setItem(CHAVE_CONTADOR, JSON.stringify(lista));
}
function esgotarPerguntas() {
  // O servidor disse que o limite acabou: o navegador passa a concordar
  localStorage.setItem(CHAVE_CONTADOR, JSON.stringify(Array(LIMITE_PERGUNTAS).fill(Date.now())));
}
const perguntasRestantes = () => Math.max(0, LIMITE_PERGUNTAS - perguntasRecentes().length);

// ---------- Respostas do modo demonstração ----------
function respostaDemo(pergunta) {
  const p = pergunta.toLowerCase();
  if (p.includes('projeto')) return '(demonstração) Ele tem 3 projetos publicados: um painel de sazonalidade do sangue para um hemocentro, o site de vendas Chef Dalma e um cartão de visita digital.';
  if (p.includes('ia')) return '(demonstração) Ele usa o Claude como assistente: a IA escreve e revisa código, e ele define o conteúdo, testa e corrige. Cada projeto tem um bloco "como usei IA".';
  return '(demonstração) Quando o assistente estiver ligado, eu respondo usando as informações deste site. Por enquanto as respostas são fixas.';
}

function iniciarAssistente() {
  if (!ENDPOINT_ASSISTENTE && !MODO_DEMO) return;

  const historico = []; // { role: 'user' | 'assistant', content: '...' }

  // ----- Botão flutuante com a mascote -----
  const botaoAbrir = document.createElement('button');
  botaoAbrir.type = 'button';
  botaoAbrir.className = 'sinapse-botao';
  botaoAbrir.setAttribute('aria-expanded', 'false');
  botaoAbrir.setAttribute('aria-controls', 'assistente-janela');
  botaoAbrir.setAttribute('aria-label', `Abrir ${NOME}, assistente de IA do portfólio`);
  botaoAbrir.innerHTML = svgSinapse('sinapse-svg');

  // Balão de boas-vindas (aparece uma vez por visita)
  const balao = document.createElement('p');
  balao.className = 'sinapse-balao';
  balao.hidden = true;
  balao.textContent = `Oi! Eu sou a ${NOME}. Quer saber algo sobre o Matheus?`;

  // ----- Janela da conversa -----
  const janela = document.createElement('section');
  janela.id = 'assistente-janela';
  janela.className = 'assistente-janela painel';
  janela.hidden = true;
  janela.setAttribute('aria-label', `${NOME}, assistente de IA`);
  janela.innerHTML = `
    <header class="assistente-topo">
      ${svgSinapse('sinapse-mini')}
      <div>
        <p class="assistente-nome">${NOME}${MODO_DEMO ? ' <span class="tag">demonstração</span>' : ''}</p>
        <p class="assistente-aviso">IA (Claude) com base nas informações deste site. Pode errar.</p>
      </div>
      <button type="button" class="assistente-fechar" aria-label="Fechar assistente">✕</button>
    </header>
    <ol class="assistente-mensagens" aria-live="polite"></ol>
    <div class="assistente-sugestoes"></div>
    <form class="assistente-form">
      <label class="visualmente-escondido" for="assistente-campo">Sua pergunta</label>
      <input id="assistente-campo" class="campo" type="text" maxlength="${LIMITE_CARACTERES}"
             placeholder="Ex.: o que o painel do hemocentro faz?" autocomplete="off">
      <button type="submit" class="botao botao-cheio">enviar</button>
    </form>
    <p class="assistente-contador" aria-live="polite"></p>
  `;

  document.body.append(balao, botaoAbrir, janela);

  const lista = janela.querySelector('.assistente-mensagens');
  const form = janela.querySelector('.assistente-form');
  const campo = janela.querySelector('#assistente-campo');
  const botaoEnviar = form.querySelector('button');
  const sugestoesEl = janela.querySelector('.assistente-sugestoes');
  const contadorEl = janela.querySelector('.assistente-contador');

  // ----- Contador visível e bloqueio ao chegar no limite -----
  function atualizarContador() {
    const restam = perguntasRestantes();
    const bloqueado = restam === 0;
    campo.disabled = bloqueado;
    botaoEnviar.disabled = bloqueado;
    sugestoesEl.querySelectorAll('button').forEach((b) => { b.disabled = bloqueado; });
    contadorEl.textContent = bloqueado
      ? `Limite de ${LIMITE_PERGUNTAS} perguntas atingido. Volte amanhã ou fale com o Matheus pelo e-mail.`
      : `${restam} de ${LIMITE_PERGUNTAS} perguntas restantes hoje`;
    contadorEl.classList.toggle('assistente-contador-fim', bloqueado);
  }

  // ----- Abrir e fechar -----
  function alternar(abrir) {
    janela.hidden = !abrir;
    balao.hidden = true;
    botaoAbrir.setAttribute('aria-expanded', String(abrir));
    botaoAbrir.classList.toggle('sinapse-aberta', abrir);
    if (abrir && !campo.disabled) campo.focus();
    if (!abrir) botaoAbrir.focus();
  }
  botaoAbrir.addEventListener('click', () => alternar(janela.hidden));
  balao.addEventListener('click', () => alternar(true));
  janela.querySelector('.assistente-fechar').addEventListener('click', () => alternar(false));
  janela.addEventListener('keydown', (e) => { if (e.key === 'Escape') alternar(false); });

  if (!sessionStorage.getItem('sinapseBalao')) {
    setTimeout(() => {
      if (!janela.hidden) return;
      balao.hidden = false;
      sessionStorage.setItem('sinapseBalao', 'sim');
      setTimeout(() => { balao.hidden = true; }, 9000);
    }, 3500);
  }

  // ----- Mensagens na tela -----
  // textContent: a resposta da IA nunca é interpretada como HTML (evita injeção de código)
  function adicionarMensagem(tipo, texto) {
    const item = document.createElement('li');
    item.className = `assistente-msg assistente-${tipo}`;
    item.textContent = texto;
    lista.append(item);
    lista.scrollTop = lista.scrollHeight;
    return item;
  }

  SUGESTOES.forEach((texto) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tag assistente-sugestao';
    b.textContent = texto;
    b.addEventListener('click', () => perguntar(texto));
    sugestoesEl.append(b);
  });

  adicionarMensagem('ia', `Oi! Eu sou a ${NOME}, a assistente deste portfólio. Posso responder perguntas sobre os projetos, os estudos e a experiência do Matheus.`);
  atualizarContador();

  // ----- Enviar pergunta -----
  async function perguntar(texto) {
    const pergunta = texto.trim();
    if (!pergunta || botaoEnviar.disabled) return;
    if (perguntasRestantes() === 0) { atualizarContador(); return; }

    sugestoesEl.hidden = true;
    adicionarMensagem('usuario', pergunta);
    historico.push({ role: 'user', content: pergunta.slice(0, LIMITE_CARACTERES) });
    campo.value = '';
    botaoEnviar.disabled = true;
    botaoAbrir.classList.add('sinapse-pensando');
    const pensando = adicionarMensagem('ia', 'pensando…');
    pensando.classList.add('assistente-pensando');

    const controle = new AbortController();
    const limite = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS);

    try {
      let respostaTexto;
      if (MODO_DEMO) {
        await new Promise((r) => setTimeout(r, 900)); // simula o tempo de resposta
        respostaTexto = respostaDemo(pergunta);
      } else {
        const resposta = await fetch(ENDPOINT_ASSISTENTE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mensagens: historico.slice(-10) }),
          signal: controle.signal,
        });
        const dados = await resposta.json().catch(() => ({}));
        if (dados.limite) esgotarPerguntas();
        if (!resposta.ok) throw new Error(dados.erro || `HTTP ${resposta.status}`);
        respostaTexto = dados.resposta;
      }

      registrarPergunta(); // só conta pergunta que teve resposta
      pensando.remove();
      adicionarMensagem('ia', respostaTexto);
      historico.push({ role: 'assistant', content: respostaTexto });
    } catch (erro) {
      pensando.remove();
      historico.pop(); // a pergunta sem resposta sai do histórico
      const mensagem = erro.name === 'AbortError'
        ? 'Demorou demais para responder. Tente de novo.'
        : !navigator.onLine
          ? 'Parece que você está sem internet.'
          : erro.message;
      adicionarMensagem('erro', `✗ ${mensagem}`);
    } finally {
      clearTimeout(limite);
      botaoAbrir.classList.remove('sinapse-pensando');
      botaoEnviar.disabled = false;
      atualizarContador();
      if (!campo.disabled) campo.focus();
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    perguntar(campo.value);
  });
}

iniciarAssistente();
