// Efeitos visuais do "HUD": abertura, brilho/inclinação dos painéis e fundo animado.
// Tudo aqui é decoração: se este arquivo falhar, o site continua funcionando.

// matchMedia lê preferências do aparelho do visitante
const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// (hover: hover) and (pointer: fine) = tem mouse. No celular, sem inclinação.
const temMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- 1. Abertura curta, uma vez por visita ---------- */
function iniciarBoot() {
  const boot = document.getElementById('boot');
  // sessionStorage dura até fechar a aba: quem navega e volta não vê de novo
  if (reduzirMovimento || sessionStorage.getItem('bootVisto')) {
    boot.remove();
    return;
  }
  sessionStorage.setItem('bootVisto', 'sim');
  boot.hidden = false;

  const lista = document.getElementById('boot-linhas');
  // Idioma vem do <html lang> (o idioma.js troca); sem ele, português
  const linhas = document.documentElement.lang.startsWith('en')
    ? ['> booting system...', '> loading projects', '> calibrating panels', '> ready.']
    : ['> iniciando sistema...', '> carregando projetos', '> calibrando painéis', '> pronto.'];
  const intervalo = 220; // ms entre linhas
  const timers = linhas.map((texto, i) =>
    setTimeout(() => lista.insertAdjacentHTML('beforeend', `<li>${texto}</li>`), i * intervalo)
  );

  function encerrar() {
    timers.forEach(clearTimeout);
    window.removeEventListener('keydown', encerrar);
    boot.classList.add('saindo');
    setTimeout(() => boot.remove(), 400); // espera o fade do CSS
  }

  timers.push(setTimeout(encerrar, linhas.length * intervalo + 300)); // ~1,2s no total
  boot.addEventListener('click', encerrar);   // clique em qualquer lugar pula
  window.addEventListener('keydown', encerrar);
}

/* ---------- 2. Brilho que segue o mouse + inclinação 3D ---------- */
// Os cards são recriados ao filtrar, então em vez de um "ouvinte" por card
// usamos um só no documento e descobrimos o painel com closest() (delegação).
function iniciarPaineis() {
  if (!temMouse || reduzirMovimento) return;

  let painelAtual = null;

  function soltar(painel) {
    painel.style.setProperty('--rx', '0deg');
    painel.style.setProperty('--ry', '0deg');
  }

  document.addEventListener('pointermove', (e) => {
    const painel = e.target.closest('.painel');
    if (painelAtual && painelAtual !== painel) soltar(painelAtual);
    painelAtual = painel;
    if (!painel) return;

    const r = painel.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;  // 0 (esquerda) a 1 (direita)
    const y = (e.clientY - r.top) / r.height;  // 0 (topo) a 1 (base)
    painel.style.setProperty('--mx', `${x * 100}%`);
    painel.style.setProperty('--my', `${y * 100}%`);

    // Só os cards de projeto inclinam; painéis de texto grandes ficariam estranhos.
    // Máximo de 5 graus: mais que isso atrapalha a leitura.
    if (painel.classList.contains('card')) {
      painel.style.setProperty('--ry', `${(x - 0.5) * 10}deg`);
      painel.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
    }
  });
}

/* ---------- 3. Fundo: grade + partículas em canvas ---------- */
function iniciarFundo() {
  const canvas = document.getElementById('fundo');
  const ctx = canvas.getContext('2d');
  let largura = 0;
  let altura = 0;
  let particulas = [];

  function redimensionar() {
    // Limita a densidade de pixels em 2: telas 3x gastariam muito no celular
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    largura = window.innerWidth;
    altura = window.innerHeight;
    canvas.width = largura * dpr;
    canvas.height = altura * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const quantidade = largura < 700 ? 25 : 55; // menos partículas em tela pequena
    particulas = Array.from({ length: quantidade }, () => ({
      x: Math.random() * largura,
      y: Math.random() * altura,
      vy: 0.1 + Math.random() * 0.3,
      r: 0.5 + Math.random() * 1.5,
    }));
  }

  function desenhar(tempo) {
    ctx.clearRect(0, 0, largura, altura);

    // Grade: verticais fixas + horizontais descendo devagar
    const passo = 48;
    const deslocamento = reduzirMovimento ? 0 : (tempo / 60) % passo;
    ctx.strokeStyle = 'rgba(63, 216, 255, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= largura; x += passo) { ctx.moveTo(x, 0); ctx.lineTo(x, altura); }
    for (let y = deslocamento - passo; y <= altura; y += passo) { ctx.moveTo(0, y); ctx.lineTo(largura, y); }
    ctx.stroke();

    // Partículas subindo
    ctx.fillStyle = 'rgba(63, 216, 255, 0.45)';
    for (const p of particulas) {
      if (!reduzirMovimento) {
        p.y -= p.vy;
        if (p.y < 0) { p.y = altura; p.x = Math.random() * largura; }
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // requestAnimationFrame pausa sozinho com a aba em segundo plano.
    // Com movimento reduzido, desenha uma vez e para (fundo estático).
    if (!reduzirMovimento) requestAnimationFrame(desenhar);
  }

  window.addEventListener('resize', () => {
    redimensionar();
    if (reduzirMovimento) desenhar(0);
  });
  redimensionar();
  requestAnimationFrame(desenhar);
}

iniciarBoot();
iniciarPaineis();
iniciarFundo();
