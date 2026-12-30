// Home: comparações arrastáveis. O controle é um campo de intervalo,
// então também funciona pelo teclado. --corte é a posição da linha.
document.querySelectorAll('.comparar-controle').forEach((controle) => {
  const mover = () => controle.parentElement.style.setProperty('--corte', `${controle.value}%`);
  controle.addEventListener('input', mover);
  mover();
});
