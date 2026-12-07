# Portfólio · Matheus Dalmacio

Estudante de ADS | JavaScript e IA

🔗 **Site:** https://matdevdalma.github.io/site-portfolio/

Feito com HTML, CSS e JavaScript puro, sem framework e sem build. Site 100% estático, publicado no GitHub Pages. As animações cinematográficas usam GSAP + ScrollTrigger e Lenis (rolagem suave), carregados por CDN; sem eles, o site aparece completo e parado.

## Português e inglês
A chavinha 🇧🇷/🇺🇸 no cabeçalho troca o idioma sem recarregar, e a escolha fica salva no navegador. Na primeira visita, navegador em inglês entra em inglês.
- Textos das páginas: `js/traducoes.js` (chaves pt/en) + atributos `data-i18n` no HTML. Corrigir texto = achar a chave, salvar, F5.
- Projetos: campo `"en"` de cada projeto em `data/projetos.json` (sem ele, o card fica em português).
- Mensagens criadas por JavaScript (cards, laboratório de erros, boot, data): dentro do próprio script.
- `js/idioma.js` aplica tudo e avisa os outros scripts com o evento `idioma`.

## Cenas (efeitos cinematográficos)
- `js/cine.js` + `css/cine.css`: kit comum a todas as páginas (abertura do título, conteúdo entrando ao rolar, grão, vinheta, Lenis e transição entre páginas).
- `js/cena-*.js` + `css/cena-*.css`: a cena própria de cada página (carrossel de projetos no início, linha do tempo na trajetória, foto na página sobre, Flip nos filtros, glitch no laboratório, ímã e letreiro no contato, "sinal perdido" na 404).
- Tudo respeita o "reduzir movimento" do sistema e tem versão simplificada no celular.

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
Os cards são gerados a partir de `data/projetos.json`. Inclua um novo objeto **sempre no fim da lista** (a posição no arquivo define o número do card: `// projeto_01`, `// projeto_02`...); não é preciso mexer no HTML. O campo `ia` (`fez`, `eu`, `corrigi`) alimenta o bloco "como usei IA" e é opcional.

## Laboratório de erros (`erros.html` + `js/erros.js`)
Sete testes reais: arquivo inexistente (fetch 404), JSON inválido, timeout com `AbortController`, novas tentativas com espera crescente (backoff), validação de formulário acessível, rede de segurança global (`error` e `unhandledrejection`) e detecção de queda de conexão. Cada teste mostra o trecho de código que trata o erro.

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
css/cine.css        kit cinematográfico comum (grão, vinheta, abertura, transições)
css/idioma.css      chavinha de idioma e grade do cabeçalho
css/cena-*.css      visual da cena de cada página
js/cine.js          kit cinematográfico comum (Lenis, abertura, revelar ao rolar)
js/cena-*.js        cena de cada página
js/traducoes.js     textos pt/en
js/idioma.js        troca de idioma
js/main.js          lê o JSON e monta os cards (e os filtros, se a página tiver)
js/hud.js           efeitos: abertura, brilho/inclinação dos painéis e fundo animado
js/erros.js         testes do laboratório de erros
js/atualizacao.js   "última atualização" no cabeçalho
cv/curriculo.html   fonte do currículo em PDF
data/projetos.json  dados dos projetos
assets/             foto, capturas dos projetos, imagem de prévia e currículo
```

## Uso de inteligência artificial
Desenvolvido com apoio de IA (Claude, da Anthropic) como assistente na escrita e revisão do código. As decisões de conteúdo, design e testes são do autor.
