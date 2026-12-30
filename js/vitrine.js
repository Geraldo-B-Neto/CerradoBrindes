// Home e catálogo: busca e categorias, com os mesmos cartões.
// Só o catálogo tem ordem e guarda o filtro no endereço.
(() => {
  const lista = document.getElementById('lista-pecas');
  const busca = document.getElementById('busca');
  const filtros = document.getElementById('filtros');
  const contagem = document.getElementById('contagem');
  const ordem = document.getElementById('ordem');

  const parametros = new URLSearchParams(location.search);
  let categoria = CATEGORIAS.some((c) => c.id === parametros.get('categoria')) ? parametros.get('categoria') : '';
  busca.value = parametros.get('busca') || '';
  if (ordem && parametros.get('ordem') === 'az') ordem.value = 'az';

  function mostrar() {
    const emOrdemAz = ordem?.value === 'az';
    const pecas = filtrarPecas(categoria, busca.value);
    if (emOrdemAz) pecas.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

    filtros.innerHTML = filtrosHtml(categoria);
    contagem.textContent = pecas.length === 1 ? '1 peça' : `${pecas.length} peças`;
    lista.innerHTML = pecas.length ? pecas.map(cartaoHtml).join('') : semResultadoHtml(busca.value);

    if (ordem) {
      const novo = new URLSearchParams();
      if (categoria) novo.set('categoria', categoria);
      if (busca.value.trim()) novo.set('busca', busca.value.trim());
      if (emOrdemAz) novo.set('ordem', 'az');
      // Guarda o filtro no endereço, para compartilhar. Alguns navegadores proíbem em file://.
      try { history.replaceState(null, '', `${location.pathname}${novo.size ? `?${novo}` : ''}`); } catch { /* segue sem o endereço */ }
    }
  }

  busca.addEventListener('input', mostrar);
  ordem?.addEventListener('change', mostrar);
  filtros.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-categoria]');
    if (!botao) return;
    categoria = botao.dataset.categoria;
    mostrar();
    filtros.querySelector(`[data-categoria="${categoria}"]`).focus({ preventScroll: true });
  });
  lista.addEventListener('click', (e) => {
    if (!e.target.closest('[data-limpar]')) return;
    categoria = '';
    busca.value = '';
    mostrar();
    busca.focus();
  });
  mostrar();
})();
