import { abreFolha } from '../../casca/desenho.js';
import { estado } from '../../casca/estado.js';
import { abreAba, vaiPara } from '../../casca/navegacao.js';
import { semanaParaFestejar } from '../../nucleo/fogo.js';
import { porcento } from '../../nucleo/numeros.js';
import { registrosDaRodada, rodadaDe } from '../../nucleo/rodadas.js';
import { treinoDe } from '../../nucleo/treinos.js';
import { menosMovimento } from '../../pecas/movimento.js';
import { desenha as desenhaSeries } from './series.js';
import { desenha } from './tela.js';

const CONTAGEM = 900;

/** Dá para mostrar o resultado enquanto o treino existe e a rodada tem algo anotado. */
function temResultado(caderno, sid) {
  const rodada = rodadaDe(caderno, sid);
  return Boolean(rodada && treinoDe(caderno, rodada.wid) && registrosDaRodada(caderno, sid).length);
}

/** A porcentagem conta de 0 até o valor, uma vez só. */
function contaPorcentagem() {
  const inicio = performance.now(), passo = (agora) => {
    const numero = document.getElementById('subiu'), t = Math.min(1, (agora - inicio) / CONTAGEM);
    if (!numero) return;
    const parte = +numero.dataset.parte;
    numero.textContent = t < 1 ? `+${Math.round(parte * 100 * (1 - (1 - t) ** 3))}%` : porcento(parte);
    if (t < 1) requestAnimationFrame(passo);
  };
  if (!menosMovimento()) requestAnimationFrame(passo);
}

export const fim = {
  nome: 'fim',
  desenha,
  antes: ({ caderno, tela }) => (temResultado(caderno, tela.sid) ? null : { nome: 'hoje' }),
  depois() {
    if (estado.tela.contou) return;
    estado.tela.contou = true;
    contaPorcentagem();
  },
  aoTocar: {
    'ver-resultado'({ dataset }) {
      vaiPara({ nome: 'fim', wid: rodadaDe(estado.caderno, dataset.s).wid, sid: dataset.s, voltaPara: dataset.v });
    },
    /** Quem veio da lista volta para ela. Quem acabou de treinar e bateu a meta da semana vai para a festa do fogo. */
    'fecha-resultado'() {
      const { wid, sid, voltaPara, acabou } = estado.tela, semana = acabou && semanaParaFestejar(estado.caderno, rodadaDe(estado.caderno, sid));
      if (semana) vaiPara({ nome: 'festa', semana });
      else if (voltaPara) vaiPara({ nome: voltaPara, wid });
      else abreAba('hoje');
    },
  },
};

export const series = {
  nome: 'series',
  desenha: desenhaSeries,
  abre: ({ sid }) => ({ sid }),
  vale: ({ caderno, folha }) => temResultado(caderno, folha.sid),
  aoTocar: { 'abre-series'({ dataset }) { abreFolha('series', { sid: dataset.s }); } },
};
