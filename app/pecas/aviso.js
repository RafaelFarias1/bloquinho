// O recado curto que aparece na tela e some sozinho.
let relogio = null;

/** Com sobre, um pedaço da tela, o recado fica em cima dele e rola junto. Sem, fica no lugar de sempre. */
export function mostraAviso(texto, sobre = null) {
  const aviso = document.getElementById('toast');
  aviso.textContent = texto;
  aviso.classList.toggle('toast--sobre', Boolean(sobre));
  aviso.style.top = sobre ? `${sobre.getBoundingClientRect().top + window.scrollY}px` : '';
  aviso.classList.add('show');
  clearTimeout(relogio);
  relogio = setTimeout(() => aviso.classList.remove('show'), 2800);
}

/** O recado que está em cima de um pedaço da tela sai com ela. Os outros esperam a hora deles. */
export function tiraAvisoDaTela() {
  const aviso = document.getElementById('toast');
  if (aviso.classList.contains('toast--sobre')) aviso.classList.remove('show');
}
