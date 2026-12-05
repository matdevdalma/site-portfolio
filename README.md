# Portfólio · Matheus Dalmacio

Estudante de ADS | JavaScript e IA

🔗 **Site:** https://matdevdalma.github.io/site-portfolio/

Feito com HTML, CSS e JavaScript puro, sem framework e sem build. O site é estático (GitHub Pages); só o assistente de IA precisa de um servidor (função na Vercel).

## Páginas
| Página | O que tem |
|---|---|
| `index.html` | apresentação curta + projetos em destaque |
| `sobre.html` | sobre mim: texto, foto e resumo |
| `projetos.html` | todos os projetos, com filtro e o bloco "como usei IA" |
| `trajetoria.html` | estudos e trabalhos (currículo em página) + PDF para baixar |
| `erros.html` | laboratório de erros: o visitante provoca falhas e vê o tratamento |
| `contato.html` | e-mail, LinkedIn e GitHub |
| `404.html` | página de "não encontrado" (o GitHub Pages usa automaticamente) |

## Como adicionar um projeto
Os cards são gerados a partir de `data/projetos.json`. Inclua um novo objeto nesse arquivo; não é preciso mexer no HTML. O campo `ia` (`fez`, `eu`, `corrigi`) alimenta o bloco "como usei IA" e é opcional. O assistente de IA também lê esse arquivo.

## Laboratório de erros (`erros.html` + `js/erros.js`)
Sete testes reais: arquivo inexistente (fetch 404), JSON inválido, timeout com `AbortController`, novas tentativas com espera crescente (backoff), validação de formulário acessível, rede de segurança global (`error` e `unhandledrejection`) e detecção de queda de conexão. Cada teste mostra o trecho de código que trata o erro.

## Assistente de IA: a Sinapse (`js/assistente.js` + `api/`)
A mascote **Sinapse** (um neurônio holográfico desenhado em SVG) abre uma conversa com o Claude. O navegador nunca fala direto com o Claude: a chave da API fica numa função serverless (`api/assistente.js`), com limite de tamanho por pergunta, lista de sites permitidos (CORS) e **limite de 5 perguntas por visitante a cada 24 horas**, contado no navegador e no servidor. O que ela sabe está em `api/_conhecimento.js` e `data/projetos.json`.

**Está desligada** enquanto `ENDPOINT_ASSISTENTE` estiver vazio em `js/assistente.js`. Para ver a mascote sem IA, acrescente `?demo-assistente` ao link de qualquer página (respostas fixas).

Para ligar:
1. Em https://console.anthropic.com: crie a conta, compre o crédito mínimo **com a recarga automática desligada**, defina um limite de gasto mensal e crie uma chave de API.
2. Em https://vercel.com: entre com o GitHub e importe este repositório (Add New → Project). Não precisa mudar a configuração de build.
3. Na Vercel, em Settings → Environment Variables, crie `ANTHROPIC_API_KEY` com a chave e faça um novo deploy.
4. Cole o endereço da Vercel terminando em `/api/assistente` em `ENDPOINT_ASSISTENTE`. Commit e push.

Modelo: `claude-opus-5-5` com esforço baixo e respostas curtas. Para gastar bem menos, troque a constante `MODELO` em `api/assistente.js` por `claude-haiku-5-5`.

## Currículo em PDF
`assets/curriculo-matheus-dalmacio.pdf` é gerado a partir de `cv/curriculo.html` (abra no navegador → Ctrl+P → Salvar como PDF). **Sem telefone de propósito.**

## Prévia no LinkedIn
As tags `og:*` de cada página e `assets/og-imagem.png` (1200×630) definem o cartão que aparece ao colar o link. Depois de mudar, use o https://www.linkedin.com/post-inspector/ para o LinkedIn buscar a versão nova.

## Última atualização
`js/atualizacao.js` mostra no cabeçalho a data do último commit, lida da API pública do GitHub. Atualiza sozinha a cada push.

## Acessibilidade e desempenho
Os efeitos respeitam o "reduzir movimento" do sistema (`prefers-reduced-motion`): o fundo fica parado e a abertura e a inclinação dos cards são desligadas. A inclinação só existe em aparelhos com mouse.

## Cabeçalho repetido
Sem build, cada página tem a sua cópia do cabeçalho e do rodapé. Ao mudar o menu, mude nas 7 páginas (o link da página atual leva `aria-current="page"`).

## Rodar localmente
O `fetch` do JSON não funciona abrindo o `index.html` com dois cliques. Use um servidor local, como a extensão Live Server do VS Code, ou `python -m http.server 8000`.

## Estrutura
```
*.html              páginas (ver tabela acima)
css/style.css       visual (identidade "HUD": painéis holográficos)
js/main.js          lê o JSON e monta os cards (e os filtros, se a página tiver)
js/hud.js           efeitos: abertura, brilho/inclinação dos painéis e fundo animado
js/erros.js         testes do laboratório de erros
js/assistente.js    janela do assistente de IA (navegador)
js/atualizacao.js   "última atualização" no cabeçalho
api/                função serverless do assistente (Vercel)
cv/curriculo.html   fonte do currículo em PDF
data/projetos.json  dados dos projetos
assets/             foto, capturas dos projetos, imagem de prévia e currículo
```

## Uso de inteligência artificial
Desenvolvido com apoio de IA (Claude, da Anthropic) como assistente na escrita e revisão do código. As decisões de conteúdo, design e testes são do autor.
