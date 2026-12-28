// As folhas de baixo do exercício: o botão Mais, mudar a carga e corrigir uma série.
import { maiuscula } from '../../nucleo/palavras.js';
import { planoDeHoje } from '../../nucleo/plano.js';
import { tecnicaDe, unidadeDe } from '../../nucleo/tecnicas.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { iconeDoSom } from '../../pecas/icones.js';
import { APONTA_ESPIANDO } from '../../pecas/kilo/aponta.js';
import { escolheCarga } from './carga.js';
import { repsDaSerie } from './reps.js';

const folha = (titulo, conteudo) => folhaDoKilo({ titulo, fecha: 'fecha-pergunta', kilo: APONTA_ESPIANDO, conteudo });
const PRONTO = botaoGrande('fecha-pergunta', 'Pronto');

function mais({ caderno, serie, exercicio, cfg }) {
  const temSom = Boolean(caderno.settings.sound || caderno.settings.voice), tecnica = tecnicaDe(exercicio), feitas = serie.reps.length;
  const noMeio = ['work', 'rest'].includes(serie.phase) && feitas > 0;
  return folha('Mais', html`
    ${noMeio ? html`${botaoLiso('encerra-serie', 'Encerrar aqui')}${botaoLiso('desfaz', `Desfazer ${cfg.mode === 'sets' ? 'a' : 'o'} ${unidadeDe(cfg).um} ${feitas}`)}` : ''}
    ${serie.phase === 'done' ? botaoLiso('descarta', 'Descartar o exercício') : ''}
    ${botaoLiso('som', html`${iconeDoSom(temSom)}${temSom ? 'Desligar som e voz' : 'Ligar som e voz'}`)}
    <div class="poco"><h3>${tecnica.nome}</h3><p>${tecnica.regra(cfg)}</p>${cfg.leve && cfg.mode !== 'time' ? html`<p>Hoje é leve: o peso não muda.</p>` : ''}</div>
    ${botaoGrande('fecha-pergunta', 'Fechar')}`);
}

function carga({ caderno, serie, exercicio }) {
  const { antes, hoje } = planoDeHoje(caderno, exercicio, serie.leve);
  return folha('Quantos quilos?', html`${escolheCarga({ carga: serie.load, nome: 'Carga da próxima série' })}<p>${antes} ${hoje}</p>${PRONTO}`);
}

function corrige({ serie, cfg }) {
  const { i } = serie.ask, titulo = `${maiuscula(unidadeDe(cfg).um)} ${i + 1}`, podeApagar = i > 0 && i === serie.reps.length - 1;
  return folha(titulo, html`${repsDaSerie(serie, i)}
    ${cfg.mode === 'sets' ? escolheCarga({ carga: serie.loads[i], nome: `Carga da ${i + 1}ª série`, i }) : ''}
    ${podeApagar ? botaoLiso('tira-bloco', 'Apagar') : ''}${PRONTO}`);
}

const FOLHAS = { mais, carga, corrige };
export const folhaAberta = (dados) => FOLHAS[dados.serie.ask?.nome]?.(dados) || null;
