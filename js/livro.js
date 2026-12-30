// Bio: livro com quatro páginas. No computador aparecem duas por vez; no celular, uma.
// A virada em si é CSS (css/bio.css). Sem JavaScript, as páginas ficam todas visíveis.
(() => {
  const livro = document.querySelector('.livro');
  const paginas = livro.querySelector('.livro-paginas');
  const folhas = [...livro.querySelectorAll('.folha')];
  const [voltar, avancar] = livro.querySelectorAll('[data-virar]');
  const contador = livro.querySelector('.livro-controles p');
  const estreito = matchMedia('(max-width: 860px)');
  let atual = 0; // primeira página à vista

  function mostrar() {
    const porVez = estreito.matches ? 1 : 2;
    atual -= atual % porVez;
    folhas.forEach((folha, n) => {
      folha.classList.toggle('folha-virada', n < atual);
      folha.inert = n < atual || n >= atual + porVez;
    });
    paginas.classList.toggle('livro-segunda-parte', atual >= 2);
    voltar.disabled = atual === 0;
    avancar.disabled = atual + porVez >= folhas.length;
    contador.textContent = `${atual / porVez + 1} de ${folhas.length / porVez}`;
  }

  function virar(sentido) {
    const porVez = estreito.matches ? 1 : 2;
    const destino = atual + sentido * porVez;
    if (destino < 0 || destino >= folhas.length) return;
    atual = destino;
    mostrar();
  }

  voltar.addEventListener('click', () => virar(-1));
  avancar.addEventListener('click', () => virar(1));

  // Clique na metade direita avança, na esquerda volta.
  paginas.addEventListener('click', (e) => {
    if (e.target.closest('a') || getSelection().toString()) return;
    const area = paginas.getBoundingClientRect();
    virar(e.clientX > area.left + area.width / 2 ? 1 : -1);
  });

  let inicio;
  paginas.addEventListener('touchstart', (e) => { inicio = e.touches[0]; }, { passive: true });
  paginas.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - inicio.clientX;
    const dy = e.changedTouches[0].clientY - inicio.clientY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) virar(dx < 0 ? 1 : -1);
  });

  estreito.addEventListener('change', mostrar);
  mostrar();
})();
