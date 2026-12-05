// Assistente de IA do portfólio: um botão flutuante que abre uma conversa.
// O navegador NÃO fala direto com o Claude: ele chama a função em api/assistente.js
// (hospedada na Vercel), que guarda a chave da API em segredo.

// Endereço da função na Vercel. Vazio = assistente desligado (o botão nem aparece).
// Depois de publicar na Vercel, cole aqui algo como:
// 'https://site-portfolio-seunome.vercel.app/api/assistente'
const ENDPOINT_ASSISTENTE = '';

const NOME_ASSISTENTE = 'Assistente MD';
const LIMITE_CARACTERES = 500;
const TEMPO_LIMITE_MS = 30000; // desiste depois de 30s (mesma ideia do laboratório de erros)

const SUGESTOES = [
  'Quais projetos ele já fez?',
  'Como ele usa IA no desenvolvimento?',
  'Que tecnologias ele estuda?',
];

function iniciarAssistente() {
  if (!ENDPOINT_ASSISTENTE) return;

  const historico = []; // { role: 'user' | 'assistant', content: '...' }

  // ----- Monta a interface -----
  const botaoAbrir = document.createElement('button');
  botaoAbrir.type = 'button';
  botaoAbrir.className = 'assistente-botao';
  botaoAbrir.setAttribute('aria-expanded', 'false');
  botaoAbrir.setAttribute('aria-controls', 'assistente-janela');
  botaoAbrir.textContent = '◆ pergunte sobre mim';

  const janela = document.createElement('section');
  janela.id = 'assistente-janela';
  janela.className = 'assistente-janela painel';
  janela.hidden = true;
  janela.setAttribute('aria-label', NOME_ASSISTENTE);
  janela.innerHTML = `
    <header class="assistente-topo">
      <p class="comentario">// ${NOME_ASSISTENTE.toLowerCase().replace(' ', '_')}</p>
      <button type="button" class="assistente-fechar" aria-label="Fechar assistente">✕</button>
    </header>
    <p class="assistente-aviso">Respostas geradas por IA (Claude) com base nas informações deste site. Podem conter erros.</p>
    <ol class="assistente-mensagens" aria-live="polite"></ol>
    <div class="assistente-sugestoes"></div>
    <form class="assistente-form">
      <label class="visualmente-escondido" for="assistente-campo">Sua pergunta</label>
      <input id="assistente-campo" class="campo" type="text" maxlength="${LIMITE_CARACTERES}"
             placeholder="Ex.: o que o painel do hemocentro faz?" autocomplete="off">
      <button type="submit" class="botao botao-cheio">enviar</button>
    </form>
  `;

  document.body.append(botaoAbrir, janela);

  const lista = janela.querySelector('.assistente-mensagens');
  const form = janela.querySelector('.assistente-form');
  const campo = janela.querySelector('#assistente-campo');
  const botaoEnviar = form.querySelector('button');
  const sugestoesEl = janela.querySelector('.assistente-sugestoes');

  // ----- Abrir e fechar -----
  function alternar(abrir) {
    janela.hidden = !abrir;
    botaoAbrir.setAttribute('aria-expanded', String(abrir));
    if (abrir) campo.focus(); else botaoAbrir.focus();
  }
  botaoAbrir.addEventListener('click', () => alternar(janela.hidden));
  janela.querySelector('.assistente-fechar').addEventListener('click', () => alternar(false));
  janela.addEventListener('keydown', (e) => { if (e.key === 'Escape') alternar(false); });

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

  adicionarMensagem('ia', 'Oi! Posso responder perguntas sobre os projetos, os estudos e a experiência do Matheus.');

  // ----- Enviar pergunta -----
  async function perguntar(texto) {
    const pergunta = texto.trim();
    if (!pergunta || botaoEnviar.disabled) return;

    sugestoesEl.hidden = true;
    adicionarMensagem('usuario', pergunta);
    historico.push({ role: 'user', content: pergunta.slice(0, LIMITE_CARACTERES) });
    campo.value = '';
    botaoEnviar.disabled = true;
    const pensando = adicionarMensagem('ia', 'pensando…');
    pensando.classList.add('assistente-pensando');

    const controle = new AbortController();
    const limite = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS);

    try {
      const resposta = await fetch(ENDPOINT_ASSISTENTE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensagens: historico.slice(-10) }),
        signal: controle.signal,
      });
      const dados = await resposta.json().catch(() => ({}));
      if (!resposta.ok) throw new Error(dados.erro || `HTTP ${resposta.status}`);

      pensando.remove();
      adicionarMensagem('ia', dados.resposta);
      historico.push({ role: 'assistant', content: dados.resposta });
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
      botaoEnviar.disabled = false;
      campo.focus();
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    perguntar(campo.value);
  });
}

iniciarAssistente();
