// Laboratório de erros: cada botão provoca uma falha real e mostra como ela é tratada.
// Os trechos de código da página (em "ver como tratei") resumem as funções daqui.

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
  const hora = new Date().toLocaleTimeString('pt-BR');
  const item = document.createElement('li');
  item.className = `console-${tipo}`;
  // textContent (e não innerHTML): mensagens de erro podem conter qualquer texto
  item.textContent = `[${hora}] ${tipo.toUpperCase()} · ${texto}`;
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
      rejeitar(new DOMException('pedido cancelado', 'AbortError'));
    });
  });
}

/* ---------- Teste 1: arquivo que não existe ---------- */
async function buscarArquivo(caminho, saida) {
  mostrar(saida, 'info', `buscando ${caminho}…`);
  try {
    const resposta = await fetch(caminho, { cache: 'no-store' });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status} (${resposta.statusText || 'sem descrição'})`);
    const dados = await resposta.json();
    mostrar(saida, 'ok', `✓ arquivo carregado: ${dados.length} projetos encontrados.`);
    registrar('ok', `${caminho} carregado`);
  } catch (erro) {
    erroProvocado();
    erroTratado();
    mostrar(saida, 'erro', `✗ não foi possível carregar "${caminho}": ${erro.message}. A página continua funcionando e mostra este aviso no lugar dos dados.`);
    registrar('erro', `fetch ${caminho} → ${erro.message}`);
  }
}

/* ---------- Teste 2: JSON mal formatado ---------- */
function validarJSON(saida) {
  const texto = document.getElementById('json-entrada').value;
  try {
    const dados = JSON.parse(texto);
    const campos = dados && typeof dados === 'object' ? Object.keys(dados).length : 0;
    mostrar(saida, 'ok', `✓ JSON válido (${Array.isArray(dados) ? 'lista' : 'objeto'} com ${campos} ${campos === 1 ? 'item' : 'itens'}).`);
    registrar('ok', 'JSON válido');
  } catch (erro) {
    erroProvocado();
    erroTratado();
    mostrar(saida, 'erro', `✗ JSON inválido: ${erro.message}. Dica: vírgula sobrando antes de "]" ou "}" é o erro mais comum.`);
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
  mostrar(saida, 'info', `pedido enviado… (servidor vai levar ${demora / 1000}s, limite ${LIMITE_MS / 1000}s)`);

  try {
    await esperar(demora, controle.signal); // simula o servidor respondendo
    mostrar(saida, 'ok', `✓ resposta em ${((performance.now() - inicio) / 1000).toFixed(1)}s, dentro do limite.`);
    registrar('ok', `pedido respondeu em ${demora / 1000}s`);
  } catch (erro) {
    if (erro.name !== 'AbortError') throw erro; // outro tipo de erro: não é deste teste
    erroProvocado();
    erroTratado();
    mostrar(saida, 'erro', `✗ cancelado após ${LIMITE_MS / 1000}s. Em vez de travar, a pessoa recebe um aviso e pode tentar de novo.`);
    registrar('erro', `timeout: pedido cancelado com AbortController após ${LIMITE_MS}ms`);
  } finally {
    clearTimeout(limite); // roda com sucesso ou com erro
  }
}

/* ---------- Teste 4: tentar de novo com espera crescente ---------- */
const MAX_TENTATIVAS = 4;

async function servidorInstavel(chanceFalha) {
  await esperar(300); // tempo de "rede"
  if (Math.random() * 100 < chanceFalha) throw new Error('503 serviço indisponível');
  return 'dados recebidos';
}

async function chamarComRetry(saida) {
  const chance = Number(document.getElementById('retry-chance').value);
  const linhas = [];
  const atualizar = (tipo) => mostrar(saida, tipo, linhas.join('\n'));

  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
    try {
      const resultado = await servidorInstavel(chance);
      linhas.push(`tentativa ${tentativa}: ✓ ${resultado}`);
      atualizar('ok');
      registrar('ok', `servidor respondeu na tentativa ${tentativa}`);
      return;
    } catch (erro) {
      erroProvocado();
      if (tentativa === MAX_TENTATIVAS) {
        linhas.push(`tentativa ${tentativa}: ✗ ${erro.message}`, `desisti depois de ${MAX_TENTATIVAS} tentativas e mostrei um aviso.`);
        erroTratado();
        atualizar('erro');
        registrar('erro', `servidor falhou ${MAX_TENTATIVAS} vezes seguidas`);
        return;
      }
      const espera = 500 * 2 ** (tentativa - 1); // 500, 1000, 2000 ms
      linhas.push(`tentativa ${tentativa}: ✗ ${erro.message} → tento de novo em ${espera / 1000}s`);
      erroTratado(); // a falha foi absorvida pela nova tentativa
      atualizar('info');
      registrar('info', `tentativa ${tentativa} falhou, nova tentativa em ${espera}ms`);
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
    !valorEmail ? 'Preencha o e-mail.'
      : !valorEmail.includes('@') ? 'Falta o "@" no e-mail.'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valorEmail) ? 'E-mail incompleto: confira o que vem depois do "@".'
      : '');
  const tamanho = mensagem.value.trim().length;
  conferir(mensagem, tamanho < 10 ? `A mensagem tem ${tamanho} caracteres; o mínimo é 10.` : '');

  if (problemas.length) {
    erroProvocado();
    erroTratado();
    problemas[0].focus(); // leva o cursor ao primeiro problema
    mostrar(saida, 'erro', `✗ ${problemas.length} ${problemas.length === 1 ? 'campo precisa' : 'campos precisam'} de ajuste. Nada foi enviado.`);
    registrar('erro', `formulário bloqueado: ${problemas.map((c) => c.id).join(', ')}`);
  } else {
    mostrar(saida, 'ok', '✓ tudo certo. (Simulação: nada foi enviado de verdade.)');
    registrar('ok', 'formulário válido');
    form.reset();
  }
}

/* ---------- Teste 6: rede de segurança global ---------- */
// Estes "ouvintes" pegam qualquer erro que escapou de todos os try/catch da página
window.addEventListener('error', (evento) => {
  placar.globais++;
  atualizarPlacar();
  registrar('erro', `erro não tratado pego pela rede de segurança: ${evento.message}`);
  avisarGlobal(`Erro não tratado registrado: ${evento.message}`);
});

window.addEventListener('unhandledrejection', (evento) => {
  placar.globais++;
  atualizarPlacar();
  const motivo = evento.reason instanceof Error ? evento.reason.message : String(evento.reason);
  registrar('erro', `promessa rejeitada sem catch: ${motivo}`);
  avisarGlobal(`Promessa sem catch registrada: ${motivo}`);
});

function avisarGlobal(texto) {
  const saida = document.querySelector('#lab-global .lab-saida');
  mostrar(saida, 'erro', `✗ ${texto}. O site continua funcionando: tente usar o menu ou outro teste.`);
}

function lancarErroSolto() {
  erroProvocado();
  // setTimeout tira o erro de dentro do clique: ninguém tem try/catch em volta dele
  setTimeout(() => {
    throw new Error('variável "usuario" é undefined (erro de propósito)');
  });
}

function rejeitarPromessa() {
  erroProvocado();
  // Promessa rejeitada sem .catch(): o navegador dispara "unhandledrejection"
  Promise.reject(new Error('servidor recusou o pedido (erro de propósito)'));
}

/* ---------- Teste 7: conexão ---------- */
function atualizarRede(mudou) {
  const online = navigator.onLine;
  const placarRede = document.getElementById('placar-rede');
  placarRede.textContent = online ? 'online' : 'offline';
  placarRede.className = online ? 'lab-ok' : 'lab-erro';
  const saida = document.querySelector('#lab-rede .lab-saida');
  if (!mudou) {
    mostrar(saida, 'info', `agora: ${online ? 'online' : 'offline'}. Desligue a conexão para ver a reação.`);
    return;
  }
  if (online) {
    mostrar(saida, 'ok', '✓ conexão de volta. Pedidos podem ser feitos de novo.');
    registrar('ok', 'conexão restabelecida');
  } else {
    erroProvocado();
    erroTratado();
    mostrar(saida, 'erro', '✗ sem conexão. O site avisa antes que os pedidos falhem, em vez de mostrar uma tela quebrada.');
    registrar('erro', 'conexão perdida (evento offline)');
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
  registrar('info', 'console limpo');
});

// Mostra o valor das faixas (sliders) enquanto a pessoa arrasta
document.getElementById('timeout-demora').addEventListener('input', (e) => {
  document.getElementById('timeout-valor').textContent = e.target.value;
});
document.getElementById('retry-chance').addEventListener('input', (e) => {
  document.getElementById('retry-valor').textContent = e.target.value;
});

atualizarRede(false);
registrar('info', 'laboratório pronto. Escolha um teste.');
