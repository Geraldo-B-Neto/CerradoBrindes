// Entrada a laser e paralaxe. Carregue por último: usa o que os outros scripts desenharam.
// Quem pede menos movimento no sistema vê tudo pronto e parado.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* ---------- Laser ----------
     --laser vai de 0% a 108% da largura. O CSS (site.css, "Laser") usa esse valor para
     mostrar só o que já foi gravado, com a borda quente. O feixe e as faíscas são o canvas. */
  const LASER = [
    // seletor, tipo, duração (ms), espera entre vizinhos (ms), vizinhos por linha
    ['.hero-titulo span', 'texto', 1300, 800, 2],
    ['.secao-titulo, .chamada-titulo, .catalogo-titulo, .produto-titulo, .caso-nome', 'texto', 1100, 0, 1],
    ['.hero-trilho a', 'imagem', 1000, 130, 8],
    ['.cartao, .historia-foto, .caso-foto, .diferencial-foto, .produto-foto', 'imagem', 1000, 140, 3],
    ['.etapas-lista svg', 'traco', 1500, 250, 4],
    ['.chamada-pena', 'traco', 2200, 0, 1],
    ['.comparar', 'comparar', 1300, 0, 1],
  ];

  const tela = document.createElement('canvas');
  tela.className = 'laser-tela';
  tela.setAttribute('aria-hidden', 'true');
  document.body.append(tela);
  const c = tela.getContext('2d');
  const cores = getComputedStyle(document.documentElement);
  const LATAO = cores.getPropertyValue('--latao').trim();
  const BRILHO = cores.getPropertyValue('--brilho').trim();

  const ativos = new Set();
  let faiscas = [];
  let rodando = false;
  let antes = 0;

  const suavizar = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

  function soltarFaiscas(x, y, quantas) {
    for (let i = 0; i < quantas && faiscas.length < 260; i += 1) {
      const angulo = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
      const forca = 60 + Math.random() * 260;
      faiscas.push({ x, y, vx: Math.cos(angulo) * forca - 50, vy: Math.sin(angulo) * forca, vida: 1, gasto: 1.4 + Math.random() * 2.2, grossura: 0.6 + Math.random() * 1.4 });
    }
  }

  function brilhar(x, y, raio) {
    const luz = c.createRadialGradient(x, y, 0, x, y, raio);
    luz.addColorStop(0, '#FFFFFF');
    luz.addColorStop(0.18, BRILHO);
    luz.addColorStop(0.45, `${LATAO}66`);
    luz.addColorStop(1, `${LATAO}00`);
    c.fillStyle = luz;
    c.fillRect(x - raio, y - raio, raio * 2, raio * 2);
  }

  function feixe(x, topo, altura, agora) {
    const linha = c.createLinearGradient(0, topo, 0, topo + altura);
    linha.addColorStop(0, `${BRILHO}00`);
    linha.addColorStop(0.5, BRILHO);
    linha.addColorStop(1, `${BRILHO}00`);
    c.fillStyle = linha;
    c.fillRect(x - 1, topo, 2, altura);
    // O foco sobe e desce rápido, como o cabeçote de uma gravadora.
    const y = topo + altura * (0.5 + 0.42 * Math.sin(agora / 26));
    brilhar(x, y, 26);
    soltarFaiscas(x, y, 3);
  }

  function gravar(trabalho, agora) {
    const { el, tipo } = trabalho;
    const t = Math.min(1, Math.max(0, (agora - trabalho.inicio) / trabalho.duracao));
    if (agora < trabalho.inicio) return;
    const p = suavizar(t);
    const area = el.getBoundingClientRect();

    if (tipo === 'traco') {
      el.style.setProperty('--traco', 1 - p);
      if (t < 1) {
        const caminho = trabalho.caminho;
        const ponto = caminho.getPointAtLength(caminho.getTotalLength() * p).matrixTransform(caminho.getScreenCTM());
        brilhar(ponto.x, ponto.y, 18);
        soltarFaiscas(ponto.x, ponto.y, 1);
      }
    } else if (tipo === 'comparar') {
      const controle = el.querySelector('input');
      controle.value = 100 - 50 * p;
      controle.dispatchEvent(new Event('input'));
      if (t < 1) feixe(area.left + area.width * (1 - p / 2), area.top, area.height, agora);
    } else {
      el.style.setProperty('--laser', `${p * 108}%`);
      if (t < 1) feixe(area.left + Math.min(1, p * 1.08) * area.width, area.top, area.height, agora);
    }
    if (t === 1) terminar(trabalho);
  }

  function terminar({ el, tipo }) {
    for (const trabalho of ativos) if (trabalho.el === el) ativos.delete(trabalho);
    el.classList.remove(`laser-${tipo}`);
    if (tipo === 'imagem') {
      el.classList.add('laser-esfria');
      setTimeout(() => el.classList.remove('laser-esfria'), 1300);
    }
  }

  function quadro(agora) {
    const passou = Math.min((agora - antes) / 1000, 0.05);
    antes = agora;
    c.clearRect(0, 0, tela.width, tela.height);
    c.globalCompositeOperation = 'lighter';
    ativos.forEach((trabalho) => gravar(trabalho, agora));
    faiscas = faiscas.filter((f) => f.vida > 0);
    faiscas.forEach((f) => {
      f.vy += 620 * passou;
      f.x += f.vx * passou;
      f.y += f.vy * passou;
      f.vida -= f.gasto * passou;
      c.globalAlpha = Math.max(0, f.vida);
      c.strokeStyle = f.vida > 0.6 ? BRILHO : LATAO;
      c.lineWidth = f.grossura;
      c.beginPath();
      c.moveTo(f.x, f.y);
      c.lineTo(f.x - f.vx * 0.022, f.y - f.vy * 0.022);
      c.stroke();
    });
    c.globalAlpha = 1;
    if (ativos.size || faiscas.length) requestAnimationFrame(quadro);
    else { rodando = false; tela.hidden = true; }
  }

  function comecar(el, { tipo, duracao, espera }) {
    if (!rodando) {
      rodando = true;
      tela.hidden = false;
      tela.width = innerWidth;
      tela.height = innerHeight;
      antes = performance.now();
      requestAnimationFrame(quadro);
    }
    ativos.add({ el, tipo, duracao, inicio: performance.now() + espera, caminho: tipo === 'traco' ? el.querySelector('path') : null });
  }

  const planos = new Map();
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      observador.unobserve(target);
      comecar(target, planos.get(target));
    });
  }, { threshold: 0.2 });

  LASER.forEach(([seletor, tipo, duracao, passo, porLinha]) => {
    document.querySelectorAll(seletor).forEach((el, n) => {
      // No carrossel só entram as fotos que já estão na tela; as outras chegam prontas.
      if (el.closest('.hero-trilho') && el.getBoundingClientRect().left > innerWidth) return;
      if (tipo === 'traco') el.querySelectorAll('path, circle, rect').forEach((p) => p.setAttribute('pathLength', 1));
      el.classList.add(`laser-${tipo}`);
      planos.set(el, { tipo, duracao, espera: (n % porLinha) * passo });
      observador.observe(el);
    });
  });
  // Quem pega na comparação antes de o laser acabar assume o controle.
  document.querySelectorAll('.comparar input').forEach((controle) => {
    ['pointerdown', 'keydown'].forEach((tipo) => controle.addEventListener(tipo, () => {
      observador.unobserve(controle.parentElement);
      terminar({ el: controle.parentElement, tipo: 'comparar' });
    }));
  });
  window.addEventListener('resize', () => { tela.width = innerWidth; tela.height = innerHeight; });
  document.documentElement.classList.remove('anima');

  /* ---------- Paralaxe ----------
     Fator positivo: anda mais devagar que a página. Negativo: mais rápido. */
  const camadas = [
    ['.fundo', 0.16, 0.14], ['.hero-titulo', 0.14, 1], ['.historia-foto', -0.09, 0.2],
    ['.caso-foto img, .diferencial-foto img', 0.07, 0.07], ['.chamada-pena', -0.12, 0.25],
  ].flatMap(([seletor, fator, limite]) => [...document.querySelectorAll(seletor)].map((el) => ({ el, fator, limite, y: 0 })));

  let marcado = false;
  function deslocar() {
    marcado = false;
    const medidas = camadas.map(({ el, y }) => { const r = el.getBoundingClientRect(); return { centro: r.top - y + r.height / 2, altura: r.height }; });
    camadas.forEach((camada, n) => {
      const { centro, altura } = medidas[n];
      if (centro < -altura || centro > innerHeight + altura) return;
      // O título parte do lugar certo no topo da página; o resto, do meio da tela.
      const distancia = camada.el.matches('.hero-titulo') ? -scrollY : centro - innerHeight / 2;
      const maximo = altura * camada.limite;
      camada.y = Math.max(-maximo, Math.min(maximo, -distancia * camada.fator));
      camada.el.style.translate = `0 ${camada.y.toFixed(1)}px`;
    });
  }
  const pedir = () => { if (!marcado) { marcado = true; requestAnimationFrame(deslocar); } };
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  deslocar();
})();
