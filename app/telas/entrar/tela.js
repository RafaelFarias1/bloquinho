// Entrar, criar conta e trocar a senha.
import { balao } from '../../pecas/balao.js';
import { botaoGrande, botaoLiso } from '../../pecas/botoes.js';
import { html } from '../../pecas/html.js';
import { ACENA } from '../../pecas/kilo/acena.js';
import { APONTA } from '../../pecas/kilo/aponta.js';
import { JOIA } from '../../pecas/kilo/joia.js';
import { opcao } from '../../pecas/opcao.js';
import { topo } from '../../pecas/topo.js';

const PARA_ENTRAR = html` data-m="entrar"`;

const campoEmail = ({ modo, email }) => html`<div><label class="rotulo" for="aEmail">E-mail</label><input id="aEmail" class="campo" type="email" inputmode="email" autocomplete="${modo === 'criar' ? 'email' : 'username'}" autocapitalize="off" spellcheck="false" data-in="email" value="${email}" placeholder="voce@email.com"></div>`;

const campoCelular = ({ celular }) => html`<div><label class="rotulo" for="aPhone">Celular</label><input id="aPhone" class="campo" type="tel" inputmode="tel" autocomplete="tel" data-in="celular" value="${celular}" placeholder="(11) 98765-4321"></div>`;

const campoSenha = ({ senha }, titulo, nova) => html`<div><label class="rotulo" for="aPass">${titulo}</label><div class="senha"><input id="aPass" class="campo" type="password" autocomplete="${nova ? 'new-password' : 'current-password'}" data-in="senha" value="${senha}" placeholder="${nova ? 'Mín. 6 caracteres' : 'Sua senha'}"><button type="button" data-a="mostra-senha" aria-controls="aPass" aria-pressed="false">Mostrar</button></div></div>`;

const erroDe = ({ erro }) => (erro ? html`<p class="erro" role="alert">${erro}</p>` : '');

const botao = ({ ocupada }, texto, esperando) => html`<button class="botao" type="submit"${ocupada ? html` disabled` : ''}>${ocupada ? esperando : texto}</button>`;

const formulario = (conteudo) => html`<form class="entrada entra" data-f="entrar" novalidate>${conteudo}</form>`;

const enviado = ({ recado }) => html`${balao('Confere seu e-mail.')}${JOIA}
    <h1 class="sr">Confere seu e-mail</h1>
    <p class="cartao entra">${recado}</p>
    <div class="empurra entra">${botaoGrande('modo-de-entrar', 'Voltar pra entrar', { dados: PARA_ENTRAR })}</div>`;

const esqueci = (entrada) => html`${topo({ volta: 'modo-de-entrar', texto: 'Voltar', dados: PARA_ENTRAR })}
    ${balao('Acontece! Eu te mando um link pra criar outra.')}${APONTA}
    <h1 class="titulo-da-senha entra">Esqueci a senha</h1>
    ${formulario(html`${campoEmail(entrada)}${erroDe(entrada)}${botao(entrada, 'Mandar o link', 'Mandando…')}`)}`;

const senhaNova = (entrada) => html`${balao('Escolhe a senha nova da sua conta.')}${APONTA}
    <h1 class="titulo-da-senha entra">Senha nova</h1>
    ${formulario(html`${campoSenha(entrada, 'Senha nova', true)}${erroDe(entrada)}${botao(entrada, 'Salvar a senha', 'Salvando…')}`)}`;

const modoNaAba = (modo, aberto, titulo) => opcao('modo-de-entrar', titulo, modo === aberto, { dados: html` data-m="${modo}"` });

function entrarOuCriar(entrada) {
  const criando = entrada.modo === 'criar';
  return html`${ACENA}
    <div class="nome-do-app entra"><h1>Bloquinho</h1><p>Seu parceiro de treino</p></div>
    <div class="cartao modos entra" role="group" aria-label="Entrar ou criar conta">${modoNaAba('entrar', entrada.modo, 'Entrar')}${modoNaAba('criar', entrada.modo, 'Criar conta')}</div>
    ${formulario(html`${campoEmail(entrada)}${criando ? campoCelular(entrada) : ''}${campoSenha(entrada, 'Senha', criando)}
      ${erroDe(entrada)}${criando ? botao(entrada, 'Criar minha conta', 'Criando a conta…') : botao(entrada, 'Entrar', 'Entrando…')}`)}
    ${criando
    ? html`<p class="dica entra">Com a conta, seus treinos ficam guardados mesmo se você trocar de celular.</p>`
    : botaoLiso('modo-de-entrar', 'Esqueci a senha', { dados: html` data-m="esqueci"`, classe: ' esqueci entra' })}`;
}

const CONTEUDO = { enviado, esqueci, 'senha-nova': senhaNova };

export const desenha = ({ entrada }) => html`<section class="tela porta">${(CONTEUDO[entrada.modo] || entrarOuCriar)(entrada)}</section>`;
