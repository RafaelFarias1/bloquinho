// A voz do celular, em português.
const temVoz = () => Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);
let voz = null, liberada = false;

function escolheVoz() {
  const vozes = speechSynthesis.getVoices();
  voz = vozes.find(({ lang }) => /^pt[-_]BR/i.test(lang)) || vozes.find(({ lang }) => /^pt/i.test(lang)) || null;
}

/** As vozes demoram a chegar em alguns celulares, então a escolha se repete quando elas chegam. */
export function ligaVoz() {
  if (!temVoz()) return;
  escolheVoz();
  speechSynthesis.addEventListener?.('voiceschanged', escolheVoz);
}

/** Uma fala muda no primeiro toque libera as próximas. */
export function liberaVoz() {
  if (liberada || !temVoz()) return;
  const muda = new SpeechSynthesisUtterance(' ');
  muda.volume = 0;
  speechSynthesis.speak(muda);
  liberada = true;
}

export function fala(texto, espera = 0) {
  if (!temVoz()) return;
  setTimeout(() => {
    speechSynthesis.cancel();
    const frase = new SpeechSynthesisUtterance(texto);
    frase.lang = 'pt-BR';
    if (voz) frase.voice = voz;
    frase.rate = 1.08;
    speechSynthesis.speak(frase);
  }, espera);
}

export function calaVoz() {
  if (temVoz()) speechSynthesis.cancel();
}
