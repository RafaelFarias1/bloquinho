// Mostra um desenho direto no navegador: troca cada {{nome}} pelo valor da tela e religa os botões.
class DCLogic {
  setState(muda) {
    this.state = { ...this.state, ...muda };
    this.pinta?.();
  }
}
addEventListener('DOMContentLoaded', () => {
  const codigo = document.querySelector('script[data-dc-script]').textContent;
  const tela = new (new Function('DCLogic', `${codigo}; return Component;`)(DCLogic))();
  const furo = /\{\{(\w+)\}\}/g, pontos = [], toques = [];
  const anda = document.createTreeWalker(document.querySelector('x-dc'), NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let no = anda.nextNode(); no; no = anda.nextNode()) {
    if (no.nodeType === Node.TEXT_NODE) {
      if (no.data.includes('{{')) pontos.push([no.data, (v) => { no.data = v; }]);
      continue;
    }
    for (const { name, value } of [...no.attributes]) {
      if (!value.includes('{{')) continue;
      if (name === 'onclick') { no.removeAttribute(name); toques.push([no, value.slice(2, -2)]); }
      else pontos.push([value, (v) => no.setAttribute(name, v)]);
    }
  }
  let valores = {};
  tela.pinta = () => {
    valores = tela.renderVals();
    for (const [molde, poe] of pontos) poe(molde.replace(furo, (_, nome) => valores[nome]));
  };
  for (const [no, nome] of toques) no.addEventListener('click', () => valores[nome]());
  tela.pinta();
  tela.componentDidMount?.();
});
