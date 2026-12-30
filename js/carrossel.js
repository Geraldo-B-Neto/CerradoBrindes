// Home: faixa de peças em movimento sem fim. Arrasta com mouse ou dedo,
// para quando o ponteiro ou o foco está em cima e tem botão de pausa.
(() => {
  const faixa = document.querySelector('.hero-faixa');
  const originais = [...faixa.children];
  const trilho = document.createElement('div');
  trilho.className = 'hero-trilho';
  trilho.append(...originais);
  for (let i = 0; i < 2; i += 1) {
    originais.forEach((peca) => {
      const copia = peca.cloneNode(true);
      copia.tabIndex = -1;
      copia.setAttribute('aria-hidden', 'true');
      trilho.append(copia);
    });
  }
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'hero-pausa';
  faixa.append(trilho, botao);
  faixa.classList.add('hero-faixa-viva');

  const VELOCIDADE = 38; // pixels por segundo
  let pausado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let emCima = false;
  let focado = false;
  let visivel = true;
  let posicao = 0;
  let anterior = 0;
  let arraste = null;

  function rotular() {
    botao.textContent = pausado ? '▶' : '❚❚';
    botao.setAttribute('aria-label', pausado ? 'Mover as fotos' : 'Pausar as fotos');
  }
  function colocar() {
    const volta = trilho.children[originais.length].offsetLeft - trilho.children[0].offsetLeft;
    posicao = ((posicao % volta) + volta) % volta;
    trilho.style.transform = `translateX(${-posicao}px)`;
  }
  function quadro(agora) {
    const passou = Math.min(agora - anterior, 50);
    anterior = agora;
    if (visivel && !pausado && !emCima && !focado && !arraste) {
      posicao += (VELOCIDADE * passou) / 1000;
      colocar();
    }
    requestAnimationFrame(quadro);
  }

  botao.addEventListener('click', () => { pausado = !pausado; rotular(); });
  trilho.addEventListener('pointerenter', (e) => { emCima = e.pointerType === 'mouse'; });
  trilho.addEventListener('pointerleave', () => { emCima = false; });
  trilho.addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    focado = true;
    faixa.scrollLeft = 0;
    posicao = e.target.offsetLeft - 24;
    colocar();
  });
  trilho.addEventListener('focusout', () => { focado = false; });

  trilho.addEventListener('dragstart', (e) => e.preventDefault());
  trilho.addEventListener('pointerdown', (e) => { arraste = { x: e.clientX, posicao, andou: false }; });
  window.addEventListener('pointermove', (e) => {
    if (!arraste) return;
    const dx = e.clientX - arraste.x;
    if (Math.abs(dx) > 6) arraste.andou = true;
    if (arraste.andou) { posicao = arraste.posicao - dx; colocar(); }
  });
  let arrastou = false;
  function soltar() { arrastou = Boolean(arraste?.andou); arraste = null; }
  window.addEventListener('pointerup', soltar);
  window.addEventListener('pointercancel', soltar);
  // Quem arrastou não quis abrir a peça.
  trilho.addEventListener('click', (e) => { if (arrastou) e.preventDefault(); arrastou = false; });

  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(faixa);
  rotular();
  requestAnimationFrame(quadro);
})();
