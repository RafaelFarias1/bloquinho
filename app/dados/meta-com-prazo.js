// A meta com prazo que a pessoa escolheu. Fica nos ajustes, que sobem para a conta.
import { domingoDe } from '../nucleo/calendario.js';
import { comecoDaNova, montaMeta, resumoDaBatida } from '../nucleo/meta-com-prazo.js';
import { caderno, mudaAjustes } from './caderno.js';
import { novoId } from './novo-id.js';

const muda = (mudancas) => mudaAjustes({ metaComPrazo: { ...caderno.settings.metaComPrazo, ...mudancas } });

/** Só existe uma por vez: a nova fica no lugar da antiga. */
export function criaMeta({ tipo, semanas }) {
  const agora = Date.now();
  mudaAjustes({ metaComPrazo: montaMeta({ id: novoId(), tipo, semanas, criadaEm: domingoDe(agora), desde: comecoDaNova(caderno, agora) }) });
}

/** As anilhas e o começo ficam. Com um prazo menor, elas podem já encher a barra. */
export function mudaMeta({ tipo, semanas, semData }) {
  muda({ tipo, semanas, semData });
  confereBarra();
}

/** null, e não uma falta: assim a conta e os outros aparelhos também a tiram. */
export const encerraMeta = () => mudaAjustes({ metaComPrazo: null });

export function continuaAteEncher() {
  if (!caderno.settings.metaComPrazo.semData) muda({ semData: true });
}

/** Se a última anilha entrou, guarda os números deste dia. Eles não mudam mais. */
export function confereBarra() {
  const batida = resumoDaBatida(caderno, Date.now());
  if (batida) mudaAjustes({ metaComPrazo: { ...caderno.settings.metaComPrazo, batida }, semanaDaMetaBatida: batida.semana });
}

export function anotaBatidaVista() {
  const { batida } = caderno.settings.metaComPrazo;
  if (!batida.vista) muda({ batida: { ...batida, vista: true } });
}
