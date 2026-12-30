# Site da Cerrado Brindes

Site estático em português (pt-BR) da Cerrado Brindes, que faz brindes corporativos em madeira, couro e metal. HTML, CSS e JavaScript puros, sem build e sem dependências. Para ver, abra `index.html` no navegador ou use um servidor local.

## A ideia

O site gira em torno de gravar. Preserve isto ao evoluir:

- Home (`index.html`): abertura com título gravado a laser e carrossel sem fim (`js/carrossel.js`). O cliente pediu para tirar dali o teste de nome; não traga de volta. Depois: vitrine com busca e categorias, bio enxuta, "Do logo à caixa", diferenciais (três comparações arrastáveis de `js/comparar.js`, intercaladas com materiais e kit), casos que se empilham na rolagem e dúvidas.
- Movimento (`js/movimento.js`): entrada a laser (títulos, fotos, desenhos e comparações) e paralaxe. Para incluir um elemento, acrescente o seletor nas listas `LASER` ou `camadas`. Respeita `prefers-reduced-motion`.
- Catálogo (`catalogo.html`): os mesmos cartões da home (`cartaoHtml` em `js/pecas.js`): foto, nome e "+", sem texto. O cliente achou os cartões com descrição feios e carregados. Tem busca, categorias e ordem (`js/vitrine.js`). O filtro fica no endereço: `catalogo.html?categoria=kits`.
- Peça (`produto.html?peca=<id>`): foto, o que gravar, lista de nomes, quantidade e, no kit sob medida, a escolha das peças (`js/produto.js`). O cliente pediu para tirar a simulação "Seu nome"; não traga de volta.
- Pedido (`js/pedido.js`): o carrinho. Janela lateral em todas as páginas com cabeçalho, salva no navegador, que termina em uma mensagem pronta de WhatsApp. É pedido de orçamento, não há pagamento no site.
- Bio (`bio.html`): a história da marca em um livro de quatro páginas que viram em 3D (`js/livro.js` e `css/bio.css`). Duas por vez no computador, uma no celular.
- Link da bio (`link-da-bio.html`): página de links do Instagram, desenhada para celular.

## Identidade escolhida pelo cliente

- Tipografia: Josefin Sans (títulos, traço fino, caixa-alta) e Mulish (textos).
- Paleta: preto, grafite, branco, latão e brilho. As cores e fontes são variáveis no início de `css/site.css`; use as variáveis, não valores soltos.
- Texto pequeno em latão só sobre preto. Sobre latão, texto preto.

## Organização

- SEO: título e descrição em cada HTML; os da página da peça vêm de `js/produto.js`. O JSON-LD da home repete as dúvidas: ao mudar uma, mude nos dois.
- As peças também estão listadas no rodapé, em HTML, para os buscadores.
- `js/pecas.js`: cadastro único das peças (nome, foto, textura, preço, mínimo). Para mudar uma peça, mexa só ali. Carregue antes dos outros scripts.
- `css/site.css`: variáveis, texturas e o que se repete entre páginas. Cada página tem ainda o seu `css/<pagina>.css`.
- As classes foram geradas a partir do quadro de design. Nomes com número no fim (`home-bloco-3`) podem ser renomeados quando você mexer no trecho.
- Cabeçalho, chamada final ("Grave a sua marca") e rodapé estão repetidos em cada HTML: mude em todos.
- `img/texturas/`: texturas geradas para o site. `img/fotos/` (WebP) e `img/logo.png`: recortes de tela do Instagram, provisórios. Os PNG de origem estão em `img/originais/`.

## Fatos confirmados no perfil do Instagram

WhatsApp (34) 99205-7218, @cerradobrindes, envio para todo o Brasil, madeira, couro e metal personalizados.

## Pendências

Não invente estes dados. Pergunte ao cliente:

- Domínio do site. Ao receber, rode `node ferramentas/dominio.mjs https://...` (canonical, og:image, robots e sitemap).
- Cidade, estado e CNPJ, para o rodapé. Com o endereço, o JSON-LD da home pode virar `LocalBusiness`.
- Bio: ano de início, cidade, primeira peça gravada, nomes e foto da equipe.
- `js/pecas.js`: `preco` e `minimo` de cada peça estão `null`. Sem preço, o site diz "Preço no orçamento"; sem mínimo, não fala em mínimo. Com todos os preços do pedido, aparece o total.
- Dúvidas da home: não respondem mínimo, prazo, pagamento, nota fiscal e troca, porque faltam os dados. Quando o cliente informar, acrescente.
- Casos: faltam ocasião, quantidade e um depoimento de cada empresa.
- Fotos marcadas com `data-foto-pendente` (kit sob medida, canetas, facas, equipe). Nas peças, enquanto `foto` for `null`, aparece um desenho em traço (`DESENHOS` em `js/pecas.js`).
- Trocar fotos e logo pelos originais em alta. As atuais mostram marcas de clientes e nomes de pessoas: confirmar a autorização de uso.

Suposições que o cliente precisa confirmar:

- Casos da home (Expocacer, Zanetti Metais, Silva Café): os nomes foram lidos nas fotos. Confirmar o nome certo e a autorização de cada empresa.
- Toda peça é gravada, sem impressão nem adesivo (base da comparação com adesivo).
- O nome da marca vem do bioma cerrado (Bio).
- A arte é aprovada pelo cliente antes de gravar, há kit sob medida e os kits saem montados na caixa.
