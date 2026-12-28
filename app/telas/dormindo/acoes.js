import { desenha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { telaDoSonoAberto } from '../../casca/sono-aberto.js';
import { seguraToques } from '../../casca/toque-seguido.js';
import { acorda, apagaSonos, naoLembra } from '../../dados/sono.js';
import { horaQueAcordou, precisaDoDia } from '../../nucleo/ficha-do-sono.js';
import { daUltimaNoite, sonosAbertos } from '../../nucleo/sono.js';
import { desenhaDormindo, desenhaPergunta } from './tela.js';

const abertos = () => sonosAbertos(estado.caderno, Date.now());
const ids = (sonos) => sonos.map(({ id }) => id);

/** Se dois aparelhos marcaram a mesma noite sem internet, ela tem dois sonos abertos, e os dois acabam juntos. O de outra noite continua esperando a pergunta. */
function acordou(quando) {
  const acabam = ids(daUltimaNoite(abertos()).filter((sono) => sono.deitou <= quando && !precisaDoDia(sono, quando)));
  acorda(acabam, quando);
  vaiPara({ nome: 'acordei', ids: acabam });
  seguraToques(); // o "Bom dia!" fica no lugar do "Acordei!"
}

/** Fica nesta tela enquanto ela for a certa: a noite pode ter acabado em outro aparelho, ou a hora de acordar ter passado. */
const antes = ({ caderno, tela }) => {
  const certa = telaDoSonoAberto(caderno) || { nome: 'hoje' };
  return certa.nome === tela.nome ? null : certa;
};

export const dormindo = {
  nome: 'dormindo',
  desenha: desenhaDormindo,
  antes,
  aoTocar: {
    /** Também é o "Acordei agora" da pergunta. */
    acordei() { acordou(Date.now()); },
    /** Desfaz só a noite que está na tela. */
    'nao-vou-dormir'() {
      apagaSonos(ids(daUltimaNoite(abertos())));
      vaiPara({ nome: 'sono' });
    },
  },
};

function responde(dados) {
  estado.tela = { ...estado.tela, ...dados };
  desenha();
}

export const queHorasAcordou = {
  nome: 'que-horas-acordou',
  desenha: desenhaPergunta,
  antes,
  aoTocar: {
    'dia-que-acordou'({ dataset }) { responde({ dia: dataset.d, erro: '' }); },
    'acordei-nessa-hora'() {
      const [sono] = abertos();
      if (!sono) return desenha(); // a noite acabou em outro aparelho enquanto a pessoa escrevia
      const { acordou: quando, erro } = horaQueAcordou(sono, estado.tela, Date.now());
      return erro ? responde({ erro }) : acordou(quando);
    },
    'nao-lembro'() {
      naoLembra(ids(abertos().slice(0, 1)));
      vaiPara({ nome: 'sono' });
    },
  },
  aoEscrever: {
    'escolhe-a-hora'({ value }) { estado.tela = { ...estado.tela, escrita: value }; },
  },
};
