import { desenha as desenhaTela } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { telaDoSonoAberto } from '../../casca/sono-aberto.js';
import { seguraToques } from '../../casca/toque-seguido.js';
import { bebeCopos } from '../../dados/cuidados.js';
import { marcaHabito } from '../../dados/habitos.js';
import { confereBarra } from '../../dados/meta-com-prazo.js';
import { fechaRodadasParadas } from '../../dados/rodadas.js';
import { temSede } from '../../nucleo/agua.js';
import { caraDoDia } from '../../nucleo/cara.js';
import { chaveDoDia } from '../../nucleo/datas.js';
import { emDeload, horaDoDeload } from '../../nucleo/deload.js';
import { ehPrimeiroDia, treinoEmDestaque } from '../../nucleo/destaque.js';
import { momentoDoDia } from '../../nucleo/dia.js';
import { temFogoApagadoParaVer } from '../../nucleo/fogo.js';
import { faltaVerABatida, prazoAcabou } from '../../nucleo/meta-com-prazo.js';
import { desenha } from './tela.js';

/** A meta batida, o aviso do deload, o fogo que apagou e o prazo que acabou aparecem sozinhos, um de cada vez. Enquanto os treinos da conta não chegam, o app ainda não sabe se é verdade. */
function telaQueApareceSozinha({ caderno, chegada, conferindo, folha }) {
  if (chegada === 'buscando' || conferindo || folha) return null;
  confereBarra(); // a última anilha pode ter vindo de outro aparelho
  if (faltaVerABatida(caderno)) return { nome: 'meta-batida' };
  const agora = Date.now();
  if (horaDoDeload(caderno, agora)) return { nome: 'deload' };
  if (temFogoApagadoParaVer(caderno, agora)) return { nome: 'fogo' };
  return prazoAcabou(caderno, agora) ? { nome: 'meta-prazo' } : null;
}

/** O que muda de assunto na cara do Kilo e no botão grande. Um copo a menos ainda é o mesmo assunto. */
function momentoDaCara(caderno, agora) {
  const { falta, botao, forte, refeicao } = caraDoDia(caderno, agora);
  return [falta, botao, forte, refeicao?.id].join();
}

export const hoje = {
  nome: 'hoje',
  desenha,
  /** A espera, o primeiro dia, cada momento do dia, cada cara do Kilo, a semana leve e cada treino em destaque entram com os seus movimentos. */
  momento: ({ caderno }) => [caderno.workouts.length > 0, ehPrimeiroDia(caderno), momentoDoDia(caderno, Date.now()), momentoDaCara(caderno, Date.now()), emDeload(caderno, Date.now()), treinoEmDestaque(caderno)?.id].join(),
  antes(estado) {
    fechaRodadasParadas();
    return (!estado.folha && telaDoSonoAberto(estado.caderno)) || telaQueApareceSozinha(estado);
  },
  aoTocar: {
    /** Enquanto falta água, cada toque é um copo. Sem sede, outro botão aparece no mesmo lugar: um segundo toque sem querer não começa nada. */
    bebi() {
      bebeCopos(chaveDoDia(Date.now()), 1);
      if (temSede(estado.caderno, Date.now())) return desenhaTela();
      vaiPara({ nome: 'hoje' });
      return seguraToques();
    },
    'marca-habito'({ dataset }) {
      marcaHabito(dataset.d, dataset.h, dataset.v === '1');
      desenhaTela();
    },
  },
};
