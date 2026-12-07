// Laboratório de erros: cada botão provoca uma falha real e mostra como ela é tratada.
// Os trechos de código da página (em "ver como tratei") resumem as funções daqui.
//
// Idioma: as mensagens ficam em MSG.pt e MSG.en. msg('chave', valores) escolhe pelo
// <html lang> no momento em que a mensagem aparece. Sem o idioma.js, fica em português.

const MSG = {
  pt: {
    buscando: ({ caminho }) => `buscando ${caminho}…`,
    semDescricao: 'sem descrição',
    arquivoOk: ({ n }) => `✓ arquivo carregado: ${n} projetos encontrados.`,
    arquivoOkLog: ({ caminho }) => `${caminho} carregado`,
    arquivoErro: ({ caminho, erro }) => `✗ não foi possível carregar "${caminho}": ${erro}. A página continua funcionando e mostra este aviso no lugar dos dados.`,
    jsonOk: ({ lista, campos }) => `✓ JSON válido (${lista ? 'lista' : 'objeto'} com ${campos} ${campos === 1 ? 'item' : 'itens'}).`,
    jsonOkLog: 'JSON válido',
    jsonErro: ({ erro }) => `✗ JSON inválido: ${erro}. Dica: vírgula sobrando antes de "]" ou "}" é o erro mais comum.`,
    pedidoEnviado: ({ demora, limite }) => `pedido enviado… (servidor vai levar ${demora}s, limite ${limite}s)`,
    pedidoOk: ({ tempo }) => `✓ resposta em ${tempo}s, dentro do limite.`,
    pedidoOkLog: ({ demora }) => `pedido respondeu em ${demora}s`,
    pedidoErro: ({ limite }) => `✗ cancelado após ${limite}s. Em vez de travar, a pessoa recebe um aviso e pode tentar de novo.`,
    pedidoErroLog: ({ ms }) => `timeout: pedido cancelado com AbortController após ${ms}ms`,
    pedidoCancelado: 'pedido cancelado',
    servidor503: '503 serviço indisponível',
    dadosRecebidos: 'dados recebidos',
    tentativaOk: ({ n, resultado }) => `tentativa ${n}: ✓ ${resultado}`,
    tentativaOkLog: ({ n }) => `servidor respondeu na tentativa ${n}`,
    tentativaFalhou: ({ n, erro }) => `tentativa ${n}: ✗ ${erro}`,
    desisti: ({ max }) => `desisti depois de ${max} tentativas e mostrei um aviso.`,
    desistiLog: ({ max }) => `servidor falhou ${max} vezes seguidas`,
    tentoDeNovo: ({ n, erro, espera }) => `tentativa ${n}: ✗ ${erro} → tento de novo em ${espera}s`,
    tentoDeNovoLog: ({ n, ms }) => `tentativa ${n} falhou, nova tentativa em ${ms}ms`,
    emailVazio: 'Preencha o e-mail.',
    emailSemArroba: 'Falta o "@" no e-mail.',
    emailIncompleto: 'E-mail incompleto: confira o que vem depois do "@".',
    mensagemCurta: ({ n }) => `A mensagem tem ${n} caracteres; o mínimo é 10.`,
    formErro: ({ n }) => `✗ ${n} ${n === 1 ? 'campo precisa' : 'campos precisam'} de ajuste. Nada foi enviado.`,
    formErroLog: ({ campos }) => `formulário bloqueado: ${campos}`,
    formOk: '✓ tudo certo. (Simulação: nada foi enviado de verdade.)',
    formOkLog: 'formulário válido',
    globalLog: ({ m }) => `erro não tratado pego pela rede de segurança: ${m}`,
    globalAviso: ({ m }) => `Erro não tratado registrado: ${m}`,
    promessaLog: ({ m }) => `promessa rejeitada sem catch: ${m}`,
    promessaAviso: ({ m }) => `Promessa sem catch registrada: ${m}`,
    continua: ({ texto }) => `✗ ${texto}. O site continua funcionando: tente usar o menu ou outro teste.`,
    erroSolto: 'variável "usuario" é undefined (erro de propósito)',
    promessaRecusada: 'servidor recusou o pedido (erro de propósito)',
    redeAgora: ({ estado }) => `agora: ${estado}. Desligue a conexão para ver a reação.`,
    redeVoltou: '✓ conexão de volta. Pedidos podem ser feitos de novo.',
    redeVoltouLog: 'conexão restabelecida',
    redeCaiu: '✗ sem conexão. O site avisa antes que os pedidos falhem, em vez de mostrar uma tela quebrada.',
    redeCaiuLog: 'conexão perdida (evento offline)',
    consoleLimpo: 'console limpo',
    pronto: 'laboratório pronto. Escolha um teste.',
  },
  en: {
    buscando: ({ caminho }) => `fetching ${caminho}…`,
    semDescricao: 'no description',
    arquivoOk: ({ n }) => `✓ file loaded: ${n} projects found.`,
    arquivoOkLog: ({ caminho }) => `${caminho} loaded`,
    arquivoErro: ({ caminho, erro }) => `✗ could not load "${caminho}": ${erro}. The page keeps working and shows this notice instead of the data.`,
    jsonOk: ({ lista, campos }) => `✓ valid JSON (${lista ? 'array' : 'object'} with ${campos} ${campos === 1 ? 'item' : 'items'}).`,
    jsonOkLog: 'valid JSON',
    jsonErro: ({ erro }) => `✗ invalid JSON: ${erro}. Tip: an extra comma before "]" or "}" is the most common mistake.`,
    pedidoEnviado: ({ demora, limite }) => `request sent… (server will take ${demora}s, limit ${limite}s)`,
    pedidoOk: ({ tempo }) => `✓ response in ${tempo}s, within the limit.`,
    pedidoOkLog: ({ demora }) => `request answered in ${demora}s`,
    pedidoErro: ({ limite }) => `✗ cancelled after ${limite}s. Instead of hanging, the person gets a notice and can try again.`,
    pedidoErroLog: ({ ms }) => `timeout: request cancelled with AbortController after ${ms}ms`,
    pedidoCancelado: 'request cancelled',
    servidor503: '503 service unavailable',
    dadosRecebidos: 'data received',
    tentativaOk: ({ n, resultado }) => `attempt ${n}: ✓ ${resultado}`,
    tentativaOkLog: ({ n }) => `server answered on attempt ${n}`,
    tentativaFalhou: ({ n, erro }) => `attempt ${n}: ✗ ${erro}`,
    desisti: ({ max }) => `gave up after ${max} attempts and showed a notice.`,
    desistiLog: ({ max }) => `server failed ${max} times in a row`,
    tentoDeNovo: ({ n, erro, espera }) => `attempt ${n}: ✗ ${erro} → trying again in ${espera}s`,
    tentoDeNovoLog: ({ n, ms }) => `attempt ${n} failed, retrying in ${ms}ms`,
    emailVazio: 'Fill in the email.',
    emailSemArroba: 'The email is missing an "@".',
    emailIncompleto: 'Incomplete email: check what comes after the "@".',
    mensagemCurta: ({ n }) => `The message has ${n} characters; the minimum is 10.`,
    formErro: ({ n }) => `✗ ${n} ${n === 1 ? 'field needs' : 'fields need'} fixing. Nothing was sent.`,
    formErroLog: ({ campos }) => `form blocked: ${campos}`,
    formOk: '✓ all good. (Simulation: nothing was actually sent.)',
    formOkLog: 'valid form',
    globalLog: ({ m }) => `unhandled error caught by the safety net: ${m}`,
    globalAviso: ({ m }) => `Unhandled error logged: ${m}`,
    promessaLog: ({ m }) => `promise rejected without catch: ${m}`,
    promessaAviso: ({ m }) => `Promise without catch logged: ${m}`,
    continua: ({ texto }) => `✗ ${texto}. The site keeps working: try the menu or another test.`,
    erroSolto: 'variable "usuario" is undefined (error on purpose)',
    promessaRecusada: 'server refused the request (error on purpose)',
    redeAgora: ({ estado }) => `now: ${estado}. Turn off the connection to see the reaction.`,
    redeVoltou: '✓ connection is back. Requests can be made again.',
    redeVoltouLog: 'connection restored',
    redeCaiu: '✗ no connection. The site warns you before requests fail, instead of showing a broken screen.',
    redeCaiuLog: 'connection lost (offline event)',
    consoleLimpo: 'console cleared',
    pronto: 'lab ready. Pick a test.',
  },
};

const emIngles = () => document.documentElement.lang.startsWith('en');

// msg('chave') ou msg('chave', { valores }): mensagem pronta no idioma atual
function msg(chave, valores = {}) {
  const item = MSG[emIngles() ? 'en' : 'pt'][chave];
  return typeof item === 'function' ? item(valores) : item;
}

/* ---------- Placar e console ---------- */
const placar = { provocados: 0, tratados: 0, globais: 0 };
const consoleLista = document.getElementById('console-lista');

function atualizarPlacar() {
  document.getElementById('placar-provocados').textContent = placar.provocados;
  document.getElementById('placar-tratados').textContent = placar.tratados;
  document.getElementById('placar-globais').textContent = placar.globais;
}

// Registra uma linha no console da página. tipo: 'ok' | 'erro' | 'info'
function registrar(tipo, texto) {
  const hora = new Date().toLocaleTimeString(emIngles() ? 'en-US' : 'pt-BR');
  const nomes = emIngles() ? { ok: 'OK', erro: 'ERROR', info: 'INFO' } : { ok: 'OK', erro: 'ERRO', info: 'INFO' };
  const item = document.createElement('li');
  item.className = `console-${tipo}`;
  // textContent (e não innerHTML): mensagens de erro podem conter qualquer texto
  item.textContent = `[${hora}] ${nomes[tipo]} · ${texto}`;
  consoleLista.prepend(item); // mais recente em cima
}

// Escreve o resultado no quadro do próprio teste
function mostrar(saida, tipo, texto) {
  saida.className = `lab-saida lab-${tipo}`;
  saida.textContent = texto;
}

function erroProvocado() { placar.provocados++; atualizarPlacar(); }
function erroTratado() { placar.tratados++; atualizarPlacar(); }

// Promessa que espera X ms e pode ser cancelada por um AbortController
function esperar(ms, signal) {
  return new Promise((resolver, rejeitar) => {
    const timer = setTimeout(resolver, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      rejeitar(new DOMException(msg('pedidoCancelado'), 'AbortError'));
    });
  });
}

/* ---------- Teste 1: arquivo que não existe ---------- */
async function buscarArquivo(caminho, saida) {
  mostrar(saida, 'info', msg('buscando', { caminho }));
  try {
    const resposta = await fetch(caminho, { cache: 'no-store' });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status} (${resposta.statusText || msg('semDescricao')})`);
    const dados = await resposta.json();
    mostrar(saida, 'ok', msg('arquivoOk', { n: dados.length }));
    registrar('ok', msg('arquivoOkLog', { caminho }));
  } catch (erro) {
    erroProvocado();
    erroTratado();
    mostrar(saida, 'erro', msg('arquivoErro', { caminho, erro: erro.message }));
    registrar('erro', `fetch ${caminho} → ${erro.message}`);
  }
}

/* ---------- Teste 2: JSON mal formatado ---------- */
function validarJSON(saida) {
  const texto = document.getElementById('json-entrada').value;
  try {
    const dados = JSON.parse(texto);
    const campos = dados && typeof dados === 'object' ? Object.keys(dados).length : 0;
    mostrar(saida, 'ok', msg('jsonOk', { lista: Array.isArray(dados), campos }));
    registrar('ok', msg('jsonOkLog'));
  } catch (erro) {
    erroProvocado();
    erroTratado();
    mostrar(saida, 'erro', msg('jsonErro', { erro: erro.message }));
    registrar('erro', `JSON.parse → ${erro.name}: ${erro.message}`);
  }
}

/* ---------- Teste 3: timeout com AbortController ---------- */
const LIMITE_MS = 2000;

async function pedidoComLimite(saida) {
  const demora = Number(document.getElementById('timeout-demora').value) * 1000;
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), LIMITE_MS);
  const inicio = performance.now();
  mostrar(saida, 'info', msg('pedidoEnviado', { demora: demora / 1000, limite: LIMITE_MS / 1000 }));

  try {
    await esperar(demora, controle.signal); // simula o servidor respondendo
    mostrar(saida, 'ok', msg('pedidoOk', { tempo: ((performance.now() - inicio) / 1000).toFixed(1) }));
    registrar('ok', msg('pedidoOkLog', { demora: demora / 1000 }));
  } catch (erro) {
    if (erro.name !== 'AbortError') throw erro; // outro tipo de erro: não é deste teste
    erroProvocado();
    erroTratado();
    mostrar(saida, 'erro', msg('pedidoErro', { limite: LIMITE_MS / 1000 }));
    registrar('erro', msg('pedidoErroLog', { ms: LIMITE_MS }));
  } finally {
    clearTimeout(limite); // roda com sucesso ou com erro
  }
}

/* ---------- Teste 4: tentar de novo com espera crescente ---------- */
const MAX_TENTATIVAS = 4;

async function servidorInstavel(chanceFalha) {
  await esperar(300); // tempo de "rede"
  if (Math.random() * 100 < chanceFalha) throw new Error(msg('servidor503'));
  return msg('dadosRecebidos');
}

async function chamarComRetry(saida) {
  const chance = Number(document.getElementById('retry-chance').value);
  const linhas = [];
  const atualizar = (tipo) => mostrar(saida, tipo, linhas.join('\n'));

  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
    try {
      const resultado = await servidorInstavel(chance);
      linhas.push(msg('tentativaOk', { n: tentativa, resultado }));
      atualizar('ok');
      registrar('ok', msg('tentativaOkLog', { n: tentativa }));
      return;
    } catch (erro) {
      erroProvocado();
      if (tentativa === MAX_TENTATIVAS) {
        linhas.push(msg('tentativaFalhou', { n: tentativa, erro: erro.message }), msg('desisti', { max: MAX_TENTATIVAS }));
        erroTratado();
        atualizar('erro');
        registrar('erro', msg('desistiLog', { max: MAX_TENTATIVAS }));
        return;
      }
      const espera = 500 * 2 ** (tentativa - 1); // 500, 1000, 2000 ms
      linhas.push(msg('tentoDeNovo', { n: tentativa, erro: erro.message, espera: espera / 1000 }));
      erroTratado(); // a falha foi absorvida pela nova tentativa
      atualizar('info');
      registrar('info', msg('tentoDeNovoLog', { n: tentativa, ms: espera }));
      await esperar(espera);
    }
  }
}

/* ---------- Teste 5: validação de formulário ---------- */
function validarFormulario(evento) {
  evento.preventDefault(); // não recarrega a página nem envia nada
  const form = evento.currentTarget;
  const saida = form.parentElement.querySelector('.lab-saida');
  const email = document.getElementById('form-email');
  const mensagem = document.getElementById('form-mensagem');

  const problemas = [];
  const conferir = (campo, erroTexto) => {
    const erroEl = document.getElementById(`${campo.id}-erro`);
    erroEl.textContent = erroTexto || '';
    campo.setAttribute('aria-invalid', erroTexto ? 'true' : 'false');
    if (erroTexto) problemas.push(campo);
  };

  const valorEmail = email.value.trim();
  conferir(email,
    !valorEmail ? msg('emailVazio')
      : !valorEmail.includes('@') ? msg('emailSemArroba')
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valorEmail) ? msg('emailIncompleto')
      : '');
  const tamanho = mensagem.value.trim().length;
  conferir(mensagem, tamanho < 10 ? msg('mensagemCurta', { n: tamanho }) : '');

  if (problemas.length) {
    erroProvocado();
    erroTratado();
    problemas[0].focus(); // leva o cursor ao primeiro problema
    mostrar(saida, 'erro', msg('formErro', { n: problemas.length }));
    registrar('erro', msg('formErroLog', { campos: problemas.map((c) => c.id).join(', ') }));
  } else {
    mostrar(saida, 'ok', msg('formOk'));
    registrar('ok', msg('formOkLog'));
    form.reset();
  }
}

/* ---------- Teste 6: rede de segurança global ---------- */
// Estes "ouvintes" pegam qualquer erro que escapou de todos os try/catch da página
window.addEventListener('error', (evento) => {
  placar.globais++;
  atualizarPlacar();
  registrar('erro', msg('globalLog', { m: evento.message }));
  avisarGlobal(msg('globalAviso', { m: evento.message }));
});

window.addEventListener('unhandledrejection', (evento) => {
  placar.globais++;
  atualizarPlacar();
  const motivo = evento.reason instanceof Error ? evento.reason.message : String(evento.reason);
  registrar('erro', msg('promessaLog', { m: motivo }));
  avisarGlobal(msg('promessaAviso', { m: motivo }));
});

function avisarGlobal(texto) {
  const saida = document.querySelector('#lab-global .lab-saida');
  mostrar(saida, 'erro', msg('continua', { texto }));
}

function lancarErroSolto() {
  erroProvocado();
  // setTimeout tira o erro de dentro do clique: ninguém tem try/catch em volta dele
  setTimeout(() => {
    throw new Error(msg('erroSolto'));
  });
}

function rejeitarPromessa() {
  erroProvocado();
  // Promessa rejeitada sem .catch(): o navegador dispara "unhandledrejection"
  Promise.reject(new Error(msg('promessaRecusada')));
}

/* ---------- Teste 7: conexão ---------- */
function atualizarRede(mudou) {
  const online = navigator.onLine;
  const placarRede = document.getElementById('placar-rede');
  placarRede.textContent = online ? 'online' : 'offline';
  placarRede.className = online ? 'lab-ok' : 'lab-erro';
  const saida = document.querySelector('#lab-rede .lab-saida');
  if (!mudou) {
    mostrar(saida, 'info', msg('redeAgora', { estado: online ? 'online' : 'offline' }));
    return;
  }
  if (online) {
    mostrar(saida, 'ok', msg('redeVoltou'));
    registrar('ok', msg('redeVoltouLog'));
  } else {
    erroProvocado();
    erroTratado();
    mostrar(saida, 'erro', msg('redeCaiu'));
    registrar('erro', msg('redeCaiuLog'));
  }
}

window.addEventListener('online', () => atualizarRede(true));
window.addEventListener('offline', () => atualizarRede(true));

/* ---------- Ligando os botões ---------- */
// Um único ouvinte para todos os botões com data-teste (delegação)
document.addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-teste]');
  if (!botao) return;
  const saida = botao.closest('.lab').querySelector('.lab-saida');

  const testes = {
    'arquivo-ok': () => buscarArquivo('data/projetos.json', saida),
    'arquivo-404': () => buscarArquivo('data/arquivo-que-nao-existe.json', saida),
    json: () => validarJSON(saida),
    timeout: () => pedidoComLimite(saida),
    retry: async () => {
      botao.disabled = true; // evita cliques repetidos durante as tentativas
      try { await chamarComRetry(saida); } finally { botao.disabled = false; }
    },
    'global-erro': lancarErroSolto,
    'global-promessa': rejeitarPromessa,
  };
  testes[botao.dataset.teste]?.();
});

document.getElementById('form-lab').addEventListener('submit', validarFormulario);

document.getElementById('console-limpar').addEventListener('click', () => {
  consoleLista.replaceChildren();
  registrar('info', msg('consoleLimpo'));
});

// Mostra o valor das faixas (sliders) enquanto a pessoa arrasta
function mostrarFaixas() {
  document.getElementById('timeout-valor').textContent = document.getElementById('timeout-demora').value;
  document.getElementById('retry-valor').textContent = document.getElementById('retry-chance').value;
}
document.getElementById('timeout-demora').addEventListener('input', mostrarFaixas);
document.getElementById('retry-chance').addEventListener('input', mostrarFaixas);

// Trocou o idioma: os rótulos das faixas foram reescritos (voltaram ao valor padrão)
// e o quadro de conexão precisa da frase no novo idioma
document.addEventListener('idioma', () => {
  mostrarFaixas();
  atualizarRede(false);
});

atualizarRede(false);
registrar('info', msg('pronto'));
