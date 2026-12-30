// Pedido (o "carrinho") e menu do celular. Carregado em todas as páginas com cabeçalho.
// O pedido fica salvo no navegador e termina em uma mensagem pronta de WhatsApp.
const Pedido = (() => {
  const CHAVE = 'cerrado_pedido_v1';
  const MAXIMO = 9999;
  const cliente = { nome: '', cidade: '', data: '' };
  let itens = ler();
  let conferindo = false;
  let relogioAviso;

  function ler() {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE));
      if (!Array.isArray(salvo)) return [];
      // Ignora peças que saíram do catálogo depois que o pedido foi salvo.
      return salvo.filter((i) => i && acharPeca(i.id) && i.quantidade > 0).map((i) => ({
        id: i.id,
        quantidade: ajustar(acharPeca(i.id), i.quantidade),
        gravacao: GRAVACOES.includes(i.gravacao) ? i.gravacao : GRAVACOES[0],
        nomes: Array.isArray(i.nomes) ? i.nomes.map(String) : [],
        pecas: Array.isArray(i.pecas) ? i.pecas.filter(acharPeca) : [],
      }));
    } catch { return []; }
  }

  function ajustar(peca, quantidade) {
    return Math.min(MAXIMO, Math.max(peca.minimo || 1, Math.floor(Number(quantidade)) || 1));
  }

  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch { /* sem armazenamento: vale só nesta página */ }
    contar();
  }

  function contar() {
    const total = itens.reduce((soma, i) => soma + i.quantidade, 0);
    document.querySelectorAll('[data-total-pedido]').forEach((el) => { el.textContent = total; });
  }

  const mesmoItem = (a, b) => a.id === b.id && a.gravacao === b.gravacao && a.pecas.join() === b.pecas.join();

  function adicionar(id, { quantidade, gravacao = GRAVACOES[0], nomes = [], pecas = [] } = {}) {
    const peca = acharPeca(id);
    if (!peca) return;
    const novo = { id, quantidade: ajustar(peca, quantidade), gravacao, nomes, pecas };
    const igual = itens.find((i) => mesmoItem(i, novo));
    if (igual) {
      igual.quantidade = ajustar(peca, igual.quantidade + novo.quantidade);
      igual.nomes = [...igual.nomes, ...nomes];
    } else {
      itens.push(novo);
    }
    salvar();
    avisar(`${novo.quantidade}x ${peca.nome}`);
  }

  // Janela lateral
  const janela = document.createElement('dialog');
  janela.className = 'pedido';
  janela.setAttribute('aria-labelledby', 'pedido-titulo');
  document.body.append(janela);

  const aviso = document.createElement('div');
  aviso.className = 'aviso';
  aviso.setAttribute('role', 'status');
  document.body.append(aviso);

  function avisar(texto) {
    aviso.innerHTML = `<p><strong>No pedido</strong> ${escapar(texto)}</p><button class="botao-peca" type="button" data-abrir-pedido>Ver pedido</button>`;
    aviso.classList.add('aviso-visivel');
    clearTimeout(relogioAviso);
    relogioAviso = setTimeout(esconderAviso, 4000);
  }
  function esconderAviso() {
    aviso.classList.remove('aviso-visivel');
    aviso.textContent = '';
  }

  function detalhes(item) {
    return [
      `Gravação: ${item.gravacao}`,
      item.pecas.length && `Peças do kit: ${item.pecas.map((id) => acharPeca(id).nome).join(', ')}`,
      item.nomes.length && `Nomes: ${item.nomes.join(', ')}`,
    ].filter(Boolean);
  }

  // Só existe total quando todas as peças do pedido têm preço cadastrado.
  function total() {
    if (!itens.every((i) => acharPeca(i.id).preco)) return null;
    return itens.reduce((soma, i) => soma + acharPeca(i.id).preco * i.quantidade, 0);
  }

  const totalHtml = () => (total() === null
    ? '<p class="pedido-total">Preço e frete vêm no orçamento, pelo WhatsApp.</p>'
    : `<p class="pedido-total">Total sem frete <strong>${emReais(total())}</strong></p>`);

  function mensagem() {
    const linhas = ['Olá, Cerrado Brindes! Montei este pedido no site e quero um orçamento:', ''];
    itens.forEach((i) => {
      linhas.push(`• ${i.quantidade}x ${acharPeca(i.id).nome}`, ...detalhes(i).map((d) => `   ${d}`));
    });
    linhas.push('');
    if (total() !== null) linhas.push(`Total sem frete: ${emReais(total())}`);
    linhas.push(...dadosCliente());
    return linhas.join('\n').trim();
  }

  function dadosCliente() {
    return [
      cliente.nome.trim() && `Nome: ${cliente.nome.trim()}`,
      cliente.cidade.trim() && `Cidade: ${cliente.cidade.trim()}`,
      cliente.data && `Preciso até: ${cliente.data.split('-').reverse().join('/')}`,
    ].filter(Boolean);
  }

  function itemHtml(item, n) {
    const peca = acharPeca(item.id);
    return `<li class="pedido-item">
<div class="pedido-foto">${fotoHtml(peca)}</div>
<div class="pedido-item-corpo">
<h3><a href="${linkPeca(peca)}">${escapar(peca.nome)}</a></h3>
${detalhes(item).map((d) => `<p>${escapar(d)}</p>`).join('')}
${peca.preco ? `<p>${emReais(peca.preco * item.quantidade)}</p>` : ''}
<div class="pedido-item-acoes">${quantidadeHtml(item.quantidade, peca, `data-item="${n}"`)}
<button class="pedido-remover" type="button" data-remover="${n}" aria-label="Remover ${escapar(peca.nome)}">Remover</button></div>
</div></li>`;
  }

  function quantidadeHtml(valor, peca, atributo = '') {
    const minimo = peca.minimo || 1;
    return `<div class="quantidade" role="group" aria-label="Quantidade de ${escapar(peca.nome)}">
<button type="button" data-passo="-1" aria-label="Diminuir">−</button>
<input type="number" inputmode="numeric" min="${minimo}" max="${MAXIMO}" value="${valor}" aria-label="Quantidade" ${atributo}>
<button type="button" data-passo="1" aria-label="Aumentar">+</button></div>`;
  }

  function desenhar() {
    const topo = (titulo) => `<header class="pedido-topo"><h2 id="pedido-titulo" tabindex="-1">${titulo}</h2>
<button class="pedido-fechar" type="button" data-fechar aria-label="Fechar pedido">×</button></header>`;

    if (!itens.length) {
      janela.innerHTML = `${topo('Seu pedido')}<div class="pedido-vazio"><p class="pedido-vazio-titulo">Nenhuma peça ainda</p>
<p>Escolha no catálogo e monte a lista. O orçamento vem pelo WhatsApp.</p>
<a class="botao-peca" href="catalogo.html">Ver o catálogo</a></div>`;
    } else if (conferindo) {
      janela.innerHTML = `${topo('Confira antes de enviar')}<div class="pedido-meio">
<ul class="pedido-resumo">${itens.map((i) => `<li><strong>${i.quantidade}x ${escapar(acharPeca(i.id).nome)}</strong>${detalhes(i).map((d) => `<span>${escapar(d)}</span>`).join('')}</li>`).join('')}</ul>
${dadosCliente().map((d) => `<p>${escapar(d)}</p>`).join('')}
<p>O WhatsApp abre com esta lista escrita. Mande o logo na mesma conversa.</p></div>
<footer class="pedido-pe">${totalHtml()}
<a class="botao-peca" href="${escapar(linkWhatsapp(mensagem()))}" target="_blank" rel="noopener">Abrir o WhatsApp</a>
<button class="botao-contorno" type="button" data-voltar>Voltar e mudar</button></footer>`;
    } else {
      janela.innerHTML = `${topo('Seu pedido')}<div class="pedido-meio">
<ul class="pedido-lista">${itens.map(itemHtml).join('')}</ul>
<fieldset class="pedido-dados"><legend>Para o orçamento (opcional)</legend>
<label>Seu nome ou empresa<input type="text" data-cliente="nome" maxlength="80" autocomplete="name" value="${escapar(cliente.nome)}"></label>
<label>Cidade de entrega<input type="text" data-cliente="cidade" maxlength="80" autocomplete="address-level2" value="${escapar(cliente.cidade)}"></label>
<label>Preciso até<input type="date" data-cliente="data" value="${escapar(cliente.data)}"></label></fieldset></div>
<footer class="pedido-pe">${totalHtml()}
<button class="botao-peca" type="button" data-conferir>Pedir orçamento</button>
<button class="pedido-remover" type="button" data-esvaziar>Esvaziar pedido</button></footer>`;
    }
  }

  function redesenhar() {
    desenhar();
    janela.querySelector('#pedido-titulo').focus();
  }

  function abrir() {
    itens = ler().length ? ler() : itens;
    conferindo = false;
    esconderAviso();
    desenhar();
    if (!janela.open) janela.showModal();
    janela.querySelector('#pedido-titulo').focus();
  }

  document.addEventListener('click', (e) => {
    const alvo = e.target.closest('button, a');
    if (e.target === janela) { janela.close(); return; }
    if (!alvo) return;
    const d = alvo.dataset;

    if ('abrirPedido' in d) abrir();
    else if ('fechar' in d) janela.close();
    else if ('conferir' in d) { conferindo = true; redesenhar(); }
    else if ('voltar' in d) { conferindo = false; redesenhar(); }
    else if ('esvaziar' in d) { itens = []; salvar(); redesenhar(); }
    else if ('remover' in d) { itens.splice(Number(d.remover), 1); salvar(); redesenhar(); }
    else if ('adicionar' in d) {
      adicionar(d.adicionar);
      alvo.textContent = '✓';
      setTimeout(() => { alvo.textContent = '+'; }, 1200);
    } else if ('passo' in d) {
      const campo = alvo.parentElement.querySelector('input');
      campo.value = Number(campo.value) + Number(d.passo);
      campo.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  document.addEventListener('change', (e) => {
    if (!e.target.matches('.quantidade input')) return;
    const campo = e.target;
    campo.value = Math.min(MAXIMO, Math.max(Number(campo.min), Math.floor(Number(campo.value)) || 1));
    if (campo.dataset.item === undefined) return;
    itens[Number(campo.dataset.item)].quantidade = Number(campo.value);
    salvar();
    janela.querySelector('.pedido-total').outerHTML = totalHtml();
  });

  janela.addEventListener('input', (e) => {
    if (e.target.dataset.cliente) cliente[e.target.dataset.cliente] = e.target.value;
  });

  // Pedido alterado em outra aba, ou página recuperada pelo botão voltar.
  function sincronizar() {
    itens = ler();
    contar();
    if (janela.open) desenhar();
  }
  window.addEventListener('storage', (e) => { if (e.key === CHAVE) sincronizar(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) sincronizar(); });

  // Menu do celular
  const botaoMenu = document.querySelector('.menu-botao');
  const menu = document.getElementById('menu');
  function abrirMenu(aberto) {
    menu.classList.toggle('menu-aberto', aberto);
    botaoMenu.setAttribute('aria-expanded', aberto);
  }
  botaoMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('menu-aberto')));
  menu.addEventListener('click', () => abrirMenu(false));

  contar();
  return { adicionar, quantidadeHtml };
})();
