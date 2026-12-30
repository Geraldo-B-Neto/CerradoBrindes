// Dados das peças. É o único lugar para cadastrar, tirar ou mudar uma peça:
// a vitrine da home, o catálogo, a página da peça e o pedido leem daqui.
//
// preco:  valor por unidade em reais, ex.: 89.9. Com null, o site diz "Preço no orçamento".
// minimo: quantidade mínima, ex.: 10. Com null, o site não fala em mínimo.
// foto:   com null, a peça aparece como um desenho gravado no material (ver DESENHOS).
const WHATSAPP = '5534992057218';

const CATEGORIAS = [
  { id: 'kits', nome: 'Kits' },
  { id: 'mesa', nome: 'Mesa de trabalho' },
  { id: 'campo', nome: 'Campo e churrasco' },
];

const GRAVACOES = ['Logo e nomes', 'Só o logo', 'Só os nomes'];

// Desenhos em traço, no estilo da pena do logo, para as peças que ainda não têm foto.
const DESENHOS = {
  'kit-sob-medida': '<path d="M30 112 100 142 170 112 100 82Z"/><path d="M30 112v58l70 32 70-32v-58M100 142v60"/><path d="M30 112 10 88 80 58 100 82M170 112l20-24-70-30-20 24"/>',
  canetas: '<g transform="rotate(35 100 125)"><path d="M90 48h20v114l-10 36-10-36Z"/><path d="M93 48V36h14v12M90 104h20M90 162h20M110 54h8v44M100 184v14"/></g>',
  'facas-inox': '<g transform="rotate(35 100 125)"><path d="M88 26c26 22 34 62 29 108H88Z"/><path d="M90 134h22v66c0 9-22 9-22 0Z"/><circle cx="101" cy="154" r="3"/><circle cx="101" cy="180" r="3"/></g>',
};

const PECAS = [
  {
    id: 'kit-churrasco', nome: 'Kit churrasco', categoria: 'kits', textura: 'madeira',
    preco: null, minimo: null,
    foto: 'img/fotos/kit-churrasco.webp', alt: 'Estojos de madeira do kit churrasco com nomes gravados',
    resumo: 'Estojo que abre e vira tábua, com garfo e faca.',
    descricao: 'O estojo de madeira guarda o garfo e a faca. Aberto, vira a tábua. O nome de quem recebe fica gravado na madeira.',
    ficha: { Material: 'Madeira e metal', Acompanha: 'Estojo-tábua, garfo e faca' },
  },
  {
    id: 'kit-onboarding', nome: 'Kit onboarding', categoria: 'kits', textura: 'madeira',
    preco: null, minimo: null,
    foto: 'img/fotos/kit-onboarding.webp', alt: 'Kit em caixa com caderno, caneta, copo de metal e chaveiro personalizados',
    resumo: 'Caderno, caneta, copo de metal e chaveiro na caixa.',
    descricao: 'Para receber quem entra na equipe. As peças levam a marca da empresa e chegam juntas e arrumadas na caixa.',
    ficha: { Acompanha: 'Caderno, caneta, copo de metal e chaveiro', Embalagem: 'Caixa montada' },
  },
  {
    id: 'kit-sob-medida', nome: 'Kit sob medida', categoria: 'kits', textura: 'madeira',
    preco: null, minimo: null, montavel: true,
    foto: null, alt: '',
    resumo: 'Você escolhe as peças, nós montamos.',
    descricao: 'Marque as peças que vão na caixa e diga quantos kits precisa. A gente responde com o orçamento do conjunto.',
    ficha: { Acompanha: 'As peças que você escolher', Embalagem: 'Caixa montada' },
  },
  {
    id: 'cadernos', nome: 'Cadernos', categoria: 'mesa', textura: 'caderno',
    preco: null, minimo: null,
    foto: 'img/fotos/cadernos.webp', posicao: 'center 80%', alt: 'Cadernos com logo e nome gravados na capa, cada um com sua caneta',
    resumo: 'Logo no centro, nome da pessoa no canto.',
    descricao: 'A capa leva o logo da empresa no centro e o nome de cada pessoa no canto. O logo repete, o nome não.',
    ficha: { 'Onde grava': 'Capa: logo no centro, nome no canto' },
  },
  {
    id: 'canetas', nome: 'Canetas', categoria: 'mesa', textura: 'latao',
    preco: null, minimo: null,
    foto: null, alt: '',
    resumo: 'Corpo de metal com nome ou marca.',
    descricao: 'Caneta de metal gravada no corpo. Vai sozinha, com o caderno ou dentro de um kit.',
    ficha: { Material: 'Metal', 'Onde grava': 'Corpo da caneta' },
  },
  {
    id: 'chaveiros', nome: 'Chaveiros', categoria: 'mesa', textura: 'latao',
    preco: null, minimo: null,
    foto: 'img/fotos/chaveiro.webp', alt: 'Chaveiro de metal com nome gravado',
    resumo: 'Metal gravado, em estojo.',
    descricao: 'Chaveiro de metal com o nome gravado, entregue em estojo.',
    ficha: { Material: 'Metal', Embalagem: 'Estojo' },
  },
  {
    id: 'chapeu-produtor', nome: 'Chapéu produtor', categoria: 'campo', textura: 'couro',
    preco: null, minimo: null,
    foto: 'img/fotos/chapeu.webp', posicao: 'center 85%', alt: 'Chapéu com faixa personalizada com a marca do cliente',
    resumo: 'Faixa com a marca da empresa, da fazenda ou do evento.',
    descricao: 'A faixa do chapéu leva a marca da empresa, da fazenda ou do evento.',
    ficha: { 'Onde grava': 'Faixa do chapéu' },
  },
  {
    id: 'tabuas', nome: 'Tábuas', categoria: 'campo', textura: 'madeira',
    preco: null, minimo: null,
    foto: 'img/fotos/tabuas.webp', alt: 'Tábuas de madeira com nomes gravados, vistas de cima',
    resumo: 'O nome de cada convidado na madeira.',
    descricao: 'Tábuas de madeira com o nome de cada convidado. Mande a lista e cada pessoa recebe a sua.',
    ficha: { Material: 'Madeira' },
  },
  {
    id: 'facas-inox', nome: 'Facas inox', categoria: 'campo', textura: 'latao',
    preco: null, minimo: null,
    foto: null, alt: '',
    resumo: 'Avulsas ou dentro do kit churrasco.',
    descricao: 'Facas de inox personalizadas. Peça avulsas ou junto com o estojo no kit churrasco.',
    ficha: { Material: 'Inox' },
  },
];

const acharPeca = (id) => PECAS.find((p) => p.id === id);
const nomeCategoria = (id) => CATEGORIAS.find((c) => c.id === id)?.nome ?? '';
const linkPeca = (peca) => `produto.html?peca=${peca.id}`;
const linkWhatsapp = (mensagem) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
const emReais = (valor) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const precoTexto = (peca) => (peca.preco ? `${emReais(peca.preco)} cada` : 'Preço no orçamento');

function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// "Chapéu" e "chapeu" precisam dar o mesmo resultado na busca.
function normalizar(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function filtrarPecas(categoria, busca) {
  const palavras = normalizar(busca).split(/\s+/).filter(Boolean);
  return PECAS.filter((p) => {
    if (categoria && p.categoria !== categoria) return false;
    const texto = normalizar([p.nome, p.resumo, p.descricao, nomeCategoria(p.categoria), ...Object.values(p.ficha)].join(' '));
    return palavras.every((palavra) => texto.includes(palavra));
  });
}

function fotoHtml(peca) {
  if (peca.foto) {
    const posicao = peca.posicao ? ` style="object-position: ${peca.posicao}"` : '';
    return `<img class="foto" src="${peca.foto}" width="366" height="366" alt="${escapar(peca.alt)}"${posicao}>`;
  }
  return `<div class="textura-${peca.textura} foto-gravada" data-foto-pendente aria-hidden="true"><svg viewBox="0 0 200 250" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${DESENHOS[peca.id] ?? ''}</svg></div>`;
}

function cartaoHtml(peca) {
  const nome = escapar(peca.nome);
  // O kit sob medida precisa das peças escolhidas, então o "+" leva à página dele.
  const mais = peca.montavel
    ? `<a class="cartao-mais" href="${linkPeca(peca)}" aria-label="Montar ${nome}">+</a>`
    : `<button class="cartao-mais" type="button" data-adicionar="${peca.id}" aria-label="Adicionar ${nome} ao pedido">+</button>`;
  return `<article class="cartao">${fotoHtml(peca)}
<h3 class="cartao-nome"><a href="${linkPeca(peca)}">${nome}</a>${peca.preco ? `<span>${emReais(peca.preco)}</span>` : ''}</h3>
${mais}</article>`;
}

function filtrosHtml(ativa) {
  return [{ id: '', nome: 'Todas' }, ...CATEGORIAS].map((c) => {
    const total = filtrarPecas(c.id, '').length;
    return `<button class="filtro" type="button" data-categoria="${c.id}" aria-pressed="${c.id === ativa}">${c.nome} <span>${total}</span></button>`;
  }).join('');
}

function semResultadoHtml(busca) {
  const pergunta = busca.trim()
    ? `Olá! Procurei "${busca.trim()}" no site e não achei. Vocês fazem?`
    : 'Olá! Não achei no site a peça que procuro. Podem me ajudar?';
  return `<div class="sem-resultado">
<p class="sem-resultado-titulo">Não achamos essa peça</p>
<p>Tente outra palavra ou pergunte se a gente faz.</p>
<div class="sem-resultado-acoes"><button class="botao-peca" type="button" data-limpar>Ver todas as peças</button>
<a class="botao-contorno" href="${linkWhatsapp(pergunta)}" target="_blank" rel="noopener">Perguntar no WhatsApp</a></div></div>`;
}
