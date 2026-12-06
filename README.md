# Portfólio · Matheus Dalmacio

Estudante de ADS | JavaScript e IA

🔗 **Site:** https://matdevdalma.github.io/site-portfolio/

Feito com HTML, CSS e JavaScript puro, sem framework e sem build. Site 100% estático, publicado no GitHub Pages.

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
