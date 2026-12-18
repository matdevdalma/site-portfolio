# Portfólio · Matheus Dalmacio

Estudante de ADS | JavaScript e IA

🔗 **Site:** https://matdevdalma.github.io/site-portfolio/

Uma página só, feita com HTML, CSS e JavaScript puro: sem framework, sem biblioteca e sem build. Publicada no GitHub Pages.

## Arquivos
| Arquivo | O que faz |
|---|---|
| `index.html` | apresentação, projetos com filtro e contato |
| `js/projetos.js` | a lista dos projetos (título, resumo, categoria, tecnologias, imagem e links) |
| `js/main.js` | monta os cards, faz o filtro e as animações leves |
| `css/style.css` | todo o visual |
| `404.html` | página de "não encontrado", que leva de volta ao início |
| `cv/curriculo.html` | base do currículo em PDF (`assets/curriculo-matheus-dalmacio.pdf`), **sem telefone de propósito** |

## Como adicionar, tirar ou reordenar um projeto
Edite só `js/projetos.js`. A ordem da lista é a ordem dos cards. A `categoria` precisa ser `sistema`, `site` ou `dados` (os botões do filtro), e o número de cada botão é contado sozinho. A imagem fica em `assets/`, em 16:9 (por exemplo, 1200×675).

## Movimento
A luz do fundo segue o mouse, os cards inclinam de leve sob o cursor e aparecem ao rolar, e o filtro troca os cards com View Transitions. Tudo isso some com o "reduzir movimento" do sistema; sem JavaScript, a página mostra a apresentação e o contato.
