import { vaiPara } from '../../casca/navegacao.js';
import { continuaAteEncher } from '../../dados/meta-com-prazo.js';
import { prazoAcabou } from '../../nucleo/meta-com-prazo.js';
import { desenha as desenhaPrazo } from './prazo.js';
import { desenha as desenhaMeta } from './tela.js';

export const meta = {
  nome: 'meta',
  desenha: desenhaMeta,
  antes({ caderno }) {
    const { metaComPrazo } = caderno.settings;
    if (!metaComPrazo) return { nome: 'hoje' };
    if (metaComPrazo.batida) return { nome: 'meta-batida' };
    return prazoAcabou(caderno, Date.now()) ? { nome: 'meta-prazo' } : null;
  },
  aoTocar: { 'abre-meta'() { vaiPara({ nome: 'meta' }); } },
};

/** O prazo acabou com a barra incompleta. Aparece uma vez: sair sem escolher vale como continuar até encher. */
export const metaPrazo = {
  nome: 'meta-prazo',
  desenha: desenhaPrazo,
  antes({ caderno }) {
    const { metaComPrazo } = caderno.settings;
    return metaComPrazo && !metaComPrazo.batida ? null : { nome: 'hoje' };
  },
  depois: continuaAteEncher,
  aoTocar: { 'continua-ate-encher'() { vaiPara({ nome: 'meta' }); } },
};
