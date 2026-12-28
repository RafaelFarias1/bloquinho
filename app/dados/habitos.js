// Os hábitos moram nos ajustes, e as marcas de cada dia na tabela dos cuidados: veja por-dia.js e nucleo/habitos.js.
// Apagar um hábito tira as marcas dele de todos os dias da conta, também dos que este aparelho não guarda. Por isso, a cada vez que o app abre,
// se tem hábito apagado, a primeira troca olha a conta inteira. Assim sai também a marca que outro aparelho subiu sem saber que ele foi apagado.
import { ontemDe } from '../nucleo/agua.js';
import { domingoDe } from '../nucleo/calendario.js';
import { daParaMudar } from '../nucleo/comida.js';
import { habitosLigados, idsApagados, juntaMarcas, marca, montaHabito, mudaNoHabito, pausaNoHabito, semAsDosApagados } from '../nucleo/habitos.js';
import { NOMES } from './aparelho.js';
import { cuidou } from './avisos-dos-cuidados.js';
import { caderno, mudaAjustes } from './caderno.js';
import { novoId } from './novo-id.js';
import { AnotadoPorDia } from './por-dia.js';

const DESDE_SEMPRE = '0001-01-01';

const marcas = new AnotadoPorDia({
  nome: NOMES.habitos, campo: 'marcas', coluna: 'habitos', junta: juntaMarcas, limpa: (dias) => semAsDosApagados(caderno, dias),
  /** No domingo, ontem é da semana passada. */
  primeiroDia: (agora) => [domingoDe(agora), ontemDe(agora)].sort()[0],
});
export const juntaMarcasGuardadas = () => marcas.recebe();
export const limpaMarcas = () => marcas.sai();
export const marcasPorSubir = () => marcas.porSubir();

/** Os hábitos apagados que esta abertura do app já procurou na conta inteira. */
let procurados = new Set();
export const faltaProcurarApagados = () => idsApagados(caderno).some((id) => !procurados.has(id));

export function abreMarcas() {
  procurados = new Set();
  marcas.abre();
}
export const marcasDesde = () => (faltaProcurarApagados() ? DESDE_SEMPRE : marcas.desde());
/** desde é de qual dia em diante estas linhas vieram. */
export function confirmaMarcas(linhas, desde) {
  const temNovidade = marcas.confirma(linhas);
  if (desde === DESDE_SEMPRE) procurados = new Set(idsApagados(caderno));
  return temNovidade;
}

/** Só hoje e ontem mudam. */
export function marcaHabito(dia, id, feito) {
  if (daParaMudar(dia, Date.now())) marcas.muda(dia, id, (antes) => marca(antes, feito, Date.now()));
}

const comHabito = (id, habito) => ({ habitos: { ...caderno.settings.habitos, [id]: habito } });
const muda = (id, comoFica) => mudaAjustes(comHabito(id, comoFica(caderno.settings.habitos[id], Date.now())));

/** Desligar só tira os hábitos da tela Hoje: nenhum é apagado nem pausado. */
const chave = (valor) => ({ habitosLigados: { valor, quando: Date.now() } });
export const ligaHabitos = (valor) => mudaAjustes(chave(valor));

/** Quem cria um hábito quer ver ele: a chave liga de novo. */
export const criaHabito = (ficha) => mudaAjustes({ ...comHabito(novoId(), montaHabito(ficha, Date.now())), ...(habitosLigados(caderno) ? {} : chave(true)) });
export const mudaHabito = (id, ficha, antes) => muda(id, (habito, agora) => mudaNoHabito(habito, ficha, antes, agora));
export const pausaHabito = (id, pausado) => muda(id, (habito, agora) => pausaNoHabito(habito, pausado, agora));

/** Não tem volta: as marcas saem deste aparelho agora, e da conta e dos outros na próxima troca. */
export function apagaHabito(id) {
  muda(id, () => ({ apagado: true }));
  juntaMarcasGuardadas();
  cuidou();
}
