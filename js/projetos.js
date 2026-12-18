// Lista dos projetos que aparecem no portfólio.
// Para incluir, tirar ou reordenar um projeto, basta mexer aqui.
// categoria: "sistema", "site" ou "dados" (são os botões do filtro).
// andamento: texto curto quando o projeto ainda não está terminado (ou null).

const PROJETOS = [
  {
    titulo: 'Agenda da Barbearia',
    resumo: 'Sistema de agendamento: o cliente escolhe serviço, barbeiro e horário; o dono vê a agenda, quem faltou e o faturamento do mês.',
    categoria: 'sistema',
    stack: ['TypeScript', 'Node.js', 'PostgreSQL', 'React'],
    imagem: 'assets/agenda-barbearia.jpg',
    imagemAlt: 'Painel da Agenda da Barbearia com a lista de clientes do dia e os botões Atendido e Faltou.',
    demo: 'https://matdevdalma.github.io/agenda-barbearia/',
    github: 'https://github.com/matdevdalma/agenda-barbearia',
    // A API dorme no servidor grátis: chamar este endereço ao abrir a demo faz ela acordar antes.
    acordar: 'https://agenda-barbearia-api-zi8m.onrender.com/api/b/navalha-dourada/servicos',
    aviso: 'O primeiro acesso pode levar até 1 minuto (servidor gratuito).',
    andamento: null,
  },
  {
    titulo: 'SecureLab',
    resumo: 'Laboratório de segurança web: cada funcionalidade tem uma versão com falhas reais do OWASP Top 10 e outra corrigida, com testes que provam cada ataque.',
    categoria: 'sistema',
    stack: ['TypeScript', 'Node.js', 'PostgreSQL', 'React'],
    imagem: 'assets/securelab.jpg',
    imagemAlt: 'Tela inicial do SecureLab: seletor Vulnerável/Seguro e os módulos de ataque.',
    demo: null, // roda só no computador; o card leva ao código
    github: 'https://github.com/matdevdalma/securelab',
    andamento: null,
  },
  {
    titulo: 'John Burgers',
    resumo: 'Site de hamburgueria com vídeo que avança junto com a rolagem e cardápio estilo delivery que fecha o pedido no WhatsApp.',
    categoria: 'site',
    stack: ['JavaScript', 'GSAP', 'Google Sheets', 'Pix'],
    imagem: 'assets/site-burger.jpg',
    imagemAlt: 'Tela inicial do John Burgers: burger na grelha em chamas.',
    demo: 'https://matdevdalma.github.io/site-burger/',
    github: 'https://github.com/matdevdalma/site-burger',
    andamento: null,
  },
  {
    titulo: 'Navalha Dourada',
    resumo: 'Modelo de site para revender a barbearias: serviços, galeria e pedido de horário que abre o WhatsApp com a mensagem pronta.',
    categoria: 'site',
    stack: ['JavaScript', 'GSAP', 'Canvas'],
    imagem: 'assets/site-barbearia.jpg',
    imagemAlt: 'Tela inicial da Navalha Dourada: barbeiro cortando cabelo e o título Corte que fala por você.',
    demo: 'https://matdevdalma.github.io/site-barbearia/',
    github: 'https://github.com/matdevdalma/site-barbearia',
    andamento: null,
  },
  {
    titulo: 'Painel do sangue',
    resumo: 'Projeto de extensão com um hemocentro: mostra em que meses o estoque de sangue fica crítico e orienta quem quer doar.',
    categoria: 'dados',
    stack: ['JavaScript', 'HTML', 'CSS', 'Acessibilidade'],
    imagem: 'assets/painel-sangue.jpg',
    imagemAlt: 'Tela inicial do painel de sazonalidade do sangue, com ilustração de hemácias.',
    demo: 'https://matdevdalma.github.io/painel-sangue/',
    github: 'https://github.com/matdevdalma/painel-sangue',
    andamento: 'aguardando dados do hemocentro',
  },
  {
    titulo: 'Chef Dalma',
    resumo: 'Site do meu serviço de sushi para eventos: pacotes, cardápio, perguntas frequentes e orçamento pelo WhatsApp.',
    categoria: 'site',
    stack: ['JavaScript', 'HTML', 'CSS'],
    imagem: 'assets/sushi-com-dalma.jpg',
    imagemAlt: 'Tela inicial do site Chef Dalma: dragão sobre um sol vermelho.',
    demo: 'https://matdevdalma.github.io/sushi-com-dalma/',
    github: 'https://github.com/matdevdalma/sushi-com-dalma',
    andamento: 'aguardando preços e fotos reais',
  },
];
