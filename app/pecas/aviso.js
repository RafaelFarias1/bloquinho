// O recado curto que aparece embaixo da tela e some sozinho.
let relogio = null;

export function mostraAviso(texto) {
  const aviso = document.getElementById('toast');
  aviso.textContent = texto;
  aviso.classList.add('show');
  clearTimeout(relogio);
  relogio = setTimeout(() => aviso.classList.remove('show'), 2800);
}
