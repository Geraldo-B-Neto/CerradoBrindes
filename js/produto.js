// Página de uma peça: produto.html?peca=<id>
(() => {
  const area = document.getElementById('produto');
  const peca = acharPeca(new URLSearchParams(location.search).get('peca'));

  if (!peca) {
    document.title = 'Peça não encontrada | Cerrado Brindes';
    document.head.insertAdjacentHTML('beforeend', '<meta name="robots" content="noindex">');
    area.innerHTML = `<div class="sem-resultado"><h1 class="sem-resultado-titulo">Não achamos essa peça</h1>
<p>O endereço pode ter mudado. Veja o catálogo completo.</p><a class="botao-peca" href="catalogo.html">Ver o catálogo</a></div>`;
    return;
  }

  descreverPagina();

  // Título, descrição, endereço canônico e trilha para os buscadores.
  function descreverPagina() {
    const titulo = `${peca.nome} com logo e nome | Cerrado Brindes`;
    const descricao = `${peca.nome}: ${peca.resumo} Personalize com o logo da empresa e os nomes. Orçamento pelo WhatsApp, envio para todo o Brasil.`;
    document.title = titulo;
    document.querySelector('meta[name="description"]').content = descricao;
    document.querySelector('meta[property="og:title"]').content = titulo;
    document.querySelector('meta[property="og:description"]').content = descricao;

    const endereco = (caminho) => new URL(caminho, location.href).href;
    const canonico = document.createElement('link');
    canonico.rel = 'canonical';
    canonico.href = endereco(linkPeca(peca));

    const passos = [['Home', 'index.html'], ['Catálogo', 'catalogo.html'], [peca.nome, linkPeca(peca)]];
    const dados = [{
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: passos.map(([name, caminho], n) => ({ '@type': 'ListItem', position: n + 1, name, item: endereco(caminho) })),
    }];
    // O Google só aceita Product com preço.
    if (peca.preco) {
      dados.push({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: peca.nome,
        description: peca.descricao,
        image: peca.foto ? endereco(peca.foto) : undefined,
        brand: { '@type': 'Brand', name: 'Cerrado Brindes' },
        offers: { '@type': 'Offer', price: peca.preco, priceCurrency: 'BRL', availability: 'https://schema.org/InStock', url: canonico.href },
      });
    }
    const estruturados = document.createElement('script');
    estruturados.type = 'application/ld+json';
    estruturados.textContent = JSON.stringify(dados);
    document.head.append(canonico, estruturados);
  }

  const ficha = { ...peca.ficha };
  if (peca.minimo) ficha['Mínimo'] = `${peca.minimo} unidades`;
  ficha.Arte = 'Você aprova antes de gravar';
  ficha.Entrega = 'Todo o Brasil';

  const paraKit = PECAS.filter((p) => p.categoria !== 'kits');
  const montagem = peca.montavel ? `<fieldset class="produto-campo"><legend>O que vai na caixa</legend>
<div class="opcoes">${paraKit.map((p) => `<label class="opcao"><input type="checkbox" name="pecas" value="${p.id}"><span>${escapar(p.nome)}</span></label>`).join('')}</div>
<p class="produto-erro" id="erro-kit" role="alert"></p></fieldset>` : '';

  area.innerHTML = `<nav class="trilha" aria-label="Você está em"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="catalogo.html">Catálogo</a><span aria-hidden="true">/</span><a href="catalogo.html?categoria=${peca.categoria}">${nomeCategoria(peca.categoria)}</a><span aria-hidden="true">/</span><span aria-current="page">${escapar(peca.nome)}</span></nav>
<div class="produto-grade">
<div class="produto-foto">${fotoHtml(peca)}</div>
<form class="produto-compra" id="form-peca">
<h1 class="produto-titulo">${escapar(peca.nome)}</h1>
<p class="produto-resumo">${escapar(peca.resumo)}</p>
<p class="produto-preco">${precoTexto(peca)}</p>
${montagem}
<fieldset class="produto-campo"><legend>O que gravar</legend><div class="opcoes">
${GRAVACOES.map((g, n) => `<label class="opcao"><input type="radio" name="gravacao" value="${g}"${n ? '' : ' checked'}><span>${g}</span></label>`).join('')}</div></fieldset>
<div class="produto-campo" id="campo-nomes"><label for="nomes">Nomes, um por linha</label>
<textarea id="nomes" rows="4" maxlength="1200" placeholder="Ana&#10;Bruno&#10;Carla" aria-describedby="dica-nomes"></textarea>
<p class="produto-dica" id="dica-nomes" aria-live="polite"></p></div>
<div class="produto-campo"><span class="produto-rotulo">Quantidade</span>${Pedido.quantidadeHtml(peca.minimo || 1, peca)}</div>
<button class="botao-peca produto-adicionar" type="submit">Adicionar ao pedido</button>
<a class="botao-contorno" href="${linkWhatsapp(`Olá! Tenho uma dúvida sobre: ${peca.nome}.`)}" target="_blank" rel="noopener">Tirar uma dúvida</a>
</form></div>
<div class="produto-detalhes"><section><h2>Sobre a peça</h2><p>${escapar(peca.descricao)}</p></section>
<section><h2>Ficha</h2><dl>${Object.entries(ficha).map(([k, v]) => `<div><dt>${k}</dt><dd>${escapar(v)}</dd></div>`).join('')}</dl></section></div>`;

  const outras = PECAS.filter((p) => p !== peca);
  document.getElementById('relacionadas').innerHTML = [
    ...outras.filter((p) => p.categoria === peca.categoria),
    ...outras.filter((p) => p.categoria !== peca.categoria),
  ].slice(0, 3).map(cartaoHtml).join('');
  document.getElementById('secao-relacionadas').hidden = false;

  const form = document.getElementById('form-peca');
  const nomes = document.getElementById('nomes');
  const dica = document.getElementById('dica-nomes');
  const quantidade = form.querySelector('.quantidade input');

  const levaNomes = () => form.elements.gravacao.value !== 'Só o logo';
  const listaNomes = () => (levaNomes() ? nomes.value.split('\n').map((n) => n.trim()).filter(Boolean) : []);

  function atualizar() {
    const lista = listaNomes();
    document.getElementById('campo-nomes').hidden = !levaNomes();
    const total = Number(quantidade.value);
    if (!lista.length) dica.textContent = 'Se ainda não tem a lista, mande depois pelo WhatsApp.';
    else if (lista.length > total) dica.textContent = `${lista.length} nomes para ${total} ${total === 1 ? 'peça' : 'peças'}. Aumente a quantidade.`;
    else dica.textContent = `${lista.length} de ${total} ${total === 1 ? 'nome' : 'nomes'}.`;
  }

  form.addEventListener('input', atualizar);
  form.addEventListener('change', atualizar);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const pecas = [...form.querySelectorAll('[name="pecas"]:checked')].map((c) => c.value);
    if (peca.montavel) {
      const erro = document.getElementById('erro-kit');
      erro.textContent = pecas.length ? '' : 'Marque pelo menos uma peça para montar o kit.';
      if (!pecas.length) { form.querySelector('[name="pecas"]').focus(); return; }
    }
    Pedido.adicionar(peca.id, { quantidade: quantidade.value, gravacao: form.elements.gravacao.value, nomes: listaNomes(), pecas });
    nomes.value = '';
    atualizar();
  });
  atualizar();
})();
