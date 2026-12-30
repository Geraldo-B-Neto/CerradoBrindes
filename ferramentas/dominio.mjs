// Grava o domínio do site onde os buscadores e as redes sociais exigem endereço completo:
// canonical, og:url, og:image, robots.txt e sitemap.xml.
// Rode de novo quando o domínio mudar ou quando entrar ou sair uma peça:
//   node ferramentas/dominio.mjs https://www.exemplo.com.br
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const raiz = new URL('../', import.meta.url);
let base;
try {
  base = new URL(process.argv[2]);
  if (base.protocol !== 'https:') throw new Error();
  if (!base.pathname.endsWith('/')) base.pathname += '/';
} catch {
  console.error('Uso: node ferramentas/dominio.mjs https://www.exemplo.com.br');
  process.exit(1);
}

const ler = (arquivo) => readFileSync(new URL(arquivo, raiz), 'utf8');
const gravar = (arquivo, texto) => writeFileSync(new URL(arquivo, raiz), texto);
const endereco = (caminho) => new URL(caminho, base).href;

const PAGINAS = { 'index.html': '', 'catalogo.html': 'catalogo.html', 'bio.html': 'bio.html', 'link-da-bio.html': 'link-da-bio.html', 'produto.html': null };
for (const [arquivo, caminho] of Object.entries(PAGINAS)) {
  const linhas = [`<meta property="og:image" content="${endereco('img/compartilhar.jpg')}">`];
  // Cada peça tem o seu endereço, montado em js/produto.js.
  if (caminho !== null) {
    linhas.push(`<link rel="canonical" href="${endereco(caminho)}">`, `<meta property="og:url" content="${endereco(caminho)}">`);
  }
  const html = ler(arquivo);
  const marca = /(<!-- dominio:[^\n]*-->\r?\n)[\s\S]*?(<!-- \/dominio -->)/;
  if (!marca.test(html)) throw new Error(`${arquivo} está sem o bloco "dominio"`);
  gravar(arquivo, html.replace(marca, (_, abre, fecha) => `${abre}${linhas.join('\n')}\n${fecha}`));
}

const pecas = vm.runInNewContext(`${ler('js/pecas.js')}\nPECAS.map((p) => p.id)`);
const urls = ['', 'catalogo.html', 'bio.html', ...pecas.map((id) => `produto.html?peca=${id}`)];
gravar('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${endereco(u)}</loc></url>`).join('\n')}
</urlset>
`);
gravar('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${endereco('sitemap.xml')}\n`);
console.log(`Domínio ${base.href} gravado em ${Object.keys(PAGINAS).length} páginas, robots.txt e sitemap.xml (${urls.length} endereços).`);
