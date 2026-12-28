// Liga as partes e abre a primeira tela.
import { ligaVoz } from './celular/voz.js';
import { abreSenhaNova, entraNoCaderno, mudouDeVista, ouveEntrada, quandoEntrar } from './casca/entrada.js';
import { desenha, mostraNovidades } from './casca/desenho.js';
import { estado } from './casca/estado.js';
import { registraFolha, registraRespostas, registraTela } from './casca/registro.js';
import { ligaRelogioDaTela } from './casca/relogio.js';
import { quandoCelularMudarDeCor } from './casca/tema.js';
import { ligaToques } from './casca/toques.js';
import { quandoCuidar } from './dados/avisos-dos-cuidados.js';
import { quandoSalvar } from './dados/caderno.js';
import { ligaConta, nuvem, troca, trocaDosCuidados } from './dados/conta.js';
import { mostraAviso } from './pecas/aviso.js';
import { acordei } from './telas/acordei/acoes.js';
import { agua, metaDaAgua } from './telas/agua/acoes.js';
import { atividade, jiuJitsu } from './telas/atividade/acoes.js';
import { calendario } from './telas/calendario/acoes.js';
import { comida } from './telas/comida/acoes.js';
import { conta } from './telas/conta/acoes.js';
import { cuidados } from './telas/cuidados/acoes.js';
import { deload } from './telas/deload/acoes.js';
import { dieta, dietaPor } from './telas/dieta/acoes.js';
import { dietaInicio } from './telas/dieta-inicio/acoes.js';
import { dormindo, queHorasAcordou } from './telas/dormindo/acoes.js';
import { editar } from './telas/editar/acoes.js';
import { entrar } from './telas/entrar/acoes.js';
import { festa } from './telas/festa/acoes.js';
import { fim, series } from './telas/fim/acoes.js';
import { fogo } from './telas/fogo/acoes.js';
import { apagaOHabito, habito } from './telas/habito/acoes.js';
import { habitos } from './telas/habitos/acoes.js';
import { historico, registro } from './telas/historico/acoes.js';
import { hoje } from './telas/hoje/acoes.js';
import { instalar, ligaInstalar, ofereceInstalar } from './telas/instalar/acoes.js';
import { mais } from './telas/mais/acoes.js';
import { meta, metaPrazo } from './telas/meta/acoes.js';
import { metaBatida } from './telas/meta-batida/acoes.js';
import { metaEscolher } from './telas/meta-escolher/acoes.js';
import { metaPlano } from './telas/meta-plano/acoes.js';
import { motivo } from './telas/motivo/acoes.js';
import { respirar } from './telas/respirar/acoes.js';
import { serie } from './telas/serie/acoes.js';
import { voltouAVista } from './telas/serie/andamento.js';
import { fichaDeSono, metaDoSono, sono } from './telas/sono/acoes.js';
import { tecnicas } from './telas/tecnicas/acoes.js';
import { celularMudouDeCor, temas } from './telas/temas/acoes.js';
import { treino } from './telas/treino/acoes.js';

const TELAS = [
  entrar, hoje, agua, comida, dietaInicio, dieta, dietaPor, sono, dormindo, queHorasAcordou, acordei, respirar, treino, editar, serie, fim, festa, fogo, deload, meta, metaPrazo, metaEscolher, metaPlano, metaBatida, historico, calendario, mais, atividade, habito, habitos, cuidados, conta,
  temas, tecnicas,
];
const FOLHAS = [motivo, series, jiuJitsu, registro, metaDaAgua, metaDoSono, fichaDeSono, apagaOHabito];

const naoGuardou = () => mostraAviso('Não deu pra salvar no aparelho. Confere se o navegador não tá em aba anônima.');

function erroDaChegada() {
  if (!nuvem.pronta) return nuvem.explicaErro(null);
  if (!nuvem.erroDoLink) return '';
  return /expired/.test(nuvem.erroDoLink) ? 'Esse link expirou. Pede outro em "esqueci a senha".' : 'Esse link não funcionou. Tenta de novo.';
}

function abrePrimeiraTela() {
  const pessoa = nuvem.quemEntrou();
  estado.entrada.erro = erroDaChegada();
  if (nuvem.recuperando) abreSenhaNova(estado.entrada.erro);
  else if (pessoa) entraNoCaderno(pessoa);
  else desenha();
}

/** Guarda o app no aparelho para abrir sem internet. A versão nova só aparece na próxima vez que a pessoa abrir. */
function guardaOApp() {
  if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

TELAS.forEach(registraTela);
FOLHAS.forEach(registraFolha);
registraRespostas(instalar);
ligaToques();
ligaVoz();
ligaInstalar();
ligaRelogioDaTela();
quandoCelularMudarDeCor(celularMudouDeCor);
ligaConta(location.search);
quandoSalvar(() => {
  troca.agenda();
  setTimeout(mostraNovidades, 0); // guardar juntou com o que outra aba tinha feito
}, naoGuardou);
quandoCuidar(() => trocaDosCuidados.agenda(), naoGuardou);
quandoEntrar(ofereceInstalar);
nuvem.escutaEntrada(ouveEntrada);
document.addEventListener('visibilitychange', voltouAVista);
document.addEventListener('visibilitychange', mudouDeVista);
/** O navegador avisa quando outra aba guarda: com duas janelas à vista, a da frente mostra na hora. */
window.addEventListener('storage', mostraNovidades);
window.addEventListener('online', () => {
  troca.agenda(0);
  trocaDosCuidados.agenda(0);
});
abrePrimeiraTela();
guardaOApp();
