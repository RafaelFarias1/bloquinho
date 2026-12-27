// Monta pedaços de página. O que entra no meio do texto é protegido: letra vira letra, nunca código.
class Html {
  constructor(texto) {
    this.texto = texto;
  }

  toString() {
    return this.texto;
  }
}

const TROCAS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function protege(valor) {
  if (valor instanceof Html) return valor.texto;
  if (Array.isArray(valor)) return valor.map(protege).join('');
  return String(valor ?? '').replace(/[&<>"']/g, (letra) => TROCAS[letra]);
}

/** Use assim: html`<b>${nome}</b>`. Só outro html, ou uma lista deles, entra sem ser protegido. */
export const html = (partes, ...valores) => new Html(partes.reduce((texto, parte, i) => texto + protege(valores[i - 1]) + parte));
