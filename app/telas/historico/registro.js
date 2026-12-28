// A folha com os detalhes de um treino do exercício, com o botão de apagar.
import { diaEMes, hora, porExtenso } from '../../nucleo/datas.js';
import { numero } from '../../nucleo/numeros.js';
import { maiuscula } from '../../nucleo/palavras.js';
import { diferenca, resumoDoRegistro } from '../../nucleo/progresso.js';
import { ehLeve, tecnicaDe } from '../../nucleo/tecnicas.js';
import { registroAnterior, registrosDoExercicio } from '../../nucleo/treinos.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { seriesFeitas } from '../../pecas/feitas.js';
import { folhaDoKilo } from '../../pecas/folha-do-kilo.js';
import { html } from '../../pecas/html.js';
import { APONTA_ESPIANDO } from '../../pecas/kilo/aponta.js';
import { quanto } from '../../pecas/quanto.js';

export function desenha({ caderno, folha }) {
  const registro = caderno.logs.find(({ id }) => id === folha.lid), registros = registrosDoExercicio(caderno, registro.eid);
  const anterior = registroAnterior(registros, registro), temSeries = registro.tech !== 'time' && registro.reps?.length > 0;
  return folhaDoKilo({
    titulo: maiuscula(porExtenso(new Date(registro.ts))), fecha: 'fecha-folha', kilo: APONTA_ESPIANDO, conteudo: html`<div class="poco detalhes">
        <h3 class="linha"><span>${resumoDoRegistro(registro)}</span>${quanto(anterior ? diferenca(registro, anterior).parte : null, ehLeve(registro))}</h3>
        ${temSeries ? seriesFeitas(registro) : ''}
        <p>${tecnicaDe(registro).nome}, às ${hora(registro.ts)}.</p>
        ${registro.next && !ehLeve(registro) ? html`<p>Na próxima: <b>${numero(registro.next)} kg</b></p>` : ''}
        ${anterior ? html`<p>Em ${diaEMes(anterior.ts)}: ${resumoDoRegistro(anterior, true)}</p>` : ''}
      </div>
      ${botaoLiso('apaga-registro', 'Apagar', { dados: html` data-l="${registro.id}"` })}
      ${botaoGrande('fecha-folha', 'Fechar')}`,
  });
}
