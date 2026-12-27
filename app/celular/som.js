// Bipe. O navegador só deixa tocar depois do primeiro toque da pessoa: é o que liberaSom faz.
let saida = null;

export function liberaSom() {
  try {
    const Saida = window.AudioContext || window.webkitAudioContext;
    if (!saida && Saida) saida = new Saida();
    if (saida?.state === 'suspended') saida.resume();
  } catch {
    // sem som, o app continua
  }
}

export function bipe(tom = 880, segundos = 0.12, volume = 0.22) {
  if (!saida) return;
  try {
    const agora = saida.currentTime, onda = saida.createOscillator(), ganho = saida.createGain();
    onda.type = 'square';
    onda.frequency.value = tom;
    ganho.gain.setValueAtTime(0.0001, agora);
    ganho.gain.exponentialRampToValueAtTime(volume, agora + 0.01);
    ganho.gain.exponentialRampToValueAtTime(0.0001, agora + segundos);
    onda.connect(ganho);
    ganho.connect(saida.destination);
    onda.start(agora);
    onda.stop(agora + segundos + 0.03);
  } catch {
    // sem som, o app continua
  }
}
