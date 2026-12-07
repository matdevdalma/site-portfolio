// "Última atualização" do cabeçalho: busca a data do último commit do repositório
// na API pública do GitHub. Assim a data se atualiza sozinha a cada push.
// A API sem login permite 60 pedidos por hora por visitante, então a data fica
// guardada no sessionStorage e só é buscada uma vez por visita.

const REPOSITORIO = 'matdevdalma/site-portfolio';

function formatarData(iso) {
  // Formato do idioma da página (o idioma.js troca o <html lang>): 07/12/2026 ou 12/07/2026
  const formato = document.documentElement.lang.startsWith('en') ? 'en-US' : 'pt-BR';
  // Sempre no horário de Brasília, mesmo para quem acessa de outro fuso
  return new Date(iso).toLocaleString(formato, {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

async function mostrarUltimaAtualizacao() {
  const el = document.getElementById('ultima-atualizacao');
  if (!el) return;

  try {
    let iso = sessionStorage.getItem('ultimaAtualizacao');
    if (!iso) {
      const resposta = await fetch(`https://api.github.com/repos/${REPOSITORIO}/commits?per_page=1`);
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
      const [ultimo] = await resposta.json();
      iso = ultimo.commit.committer.date;
      sessionStorage.setItem('ultimaAtualizacao', iso);
    }
    el.dateTime = iso; // formato de máquina, para leitores e buscadores
    el.textContent = formatarData(iso);
  } catch (erro) {
    // Sem a data (API fora, limite atingido, sem internet), a linha some em vez de mostrar erro
    console.warn('Não foi possível obter a data da última atualização:', erro.message);
    el.closest('.atualizado').hidden = true;
  }
}

mostrarUltimaAtualizacao();

// Trocou o idioma: reescreve a data no formato novo (a data já está guardada, não busca de novo)
document.addEventListener('idioma', () => {
  const el = document.getElementById('ultima-atualizacao');
  if (el && el.dateTime) el.textContent = formatarData(el.dateTime);
});
