// Entrar, criar conta e trocar a senha.
import { CANETA } from '../../pecas/campo.js';
import { html } from '../../pecas/html.js';
import { torto } from '../../pecas/sorteio.js';

const campoEmail = ({ modo, email }) => html`<div class="fgroup"><label class="t-label" for="aEmail">E-mail</label><div class="field-wrap"><input id="aEmail" class="field" type="email" inputmode="email" autocomplete="${modo === 'criar' ? 'email' : 'username'}" autocapitalize="off" spellcheck="false" data-in="email" value="${email}" placeholder="voce@email.com">${CANETA}</div></div>`;

const campoCelular = ({ celular }) => html`<div class="fgroup"><label class="t-label" for="aPhone">Celular</label><div class="field-wrap"><input id="aPhone" class="field" type="tel" inputmode="tel" autocomplete="tel" data-in="celular" value="${celular}" placeholder="(11) 98765-4321"></div></div>`;

const campoSenha = ({ senha }, titulo, nova) => html`<div class="fgroup"><label class="t-label" for="aPass">${titulo}</label><div class="field-wrap pass"><input id="aPass" class="field" type="password" autocomplete="${nova ? 'new-password' : 'current-password'}" data-in="senha" value="${senha}"${nova ? html` placeholder="mín. 6 caracteres"` : ''}><button type="button" class="link pass-eye" data-a="mostra-senha" aria-controls="aPass" aria-pressed="false">mostrar</button></div></div>`;

const erroDe = ({ erro }) => (erro ? html`<p class="auth-err" role="alert">${erro}</p>` : '');

const botao = ({ ocupada }, texto, esperando) => html`<button class="btn btn--go btn--wide btn--xl" type="submit"${ocupada ? html` disabled` : ''}>${ocupada ? esperando : texto}</button>`;

const formulario = (conteudo) => html`<form class="auth-form" data-f="entrar" novalidate>${conteudo}</form>`;

const enviado = ({ recado }) => html`<h2 class="t-card">Confere seu e-mail</h2><p>${recado}</p>
    <button class="btn btn--wide" data-a="modo-de-entrar" data-m="entrar">Voltar pra entrar</button>`;

const esqueci = (entrada) => html`<h2 class="t-card">Esqueci a senha</h2>
    ${formulario(html`<p class="t-muted">Põe o e-mail da sua conta que eu mando um link pra criar uma senha nova.</p>
      ${campoEmail(entrada)}${erroDe(entrada)}${botao(entrada, 'Mandar o link', 'Mandando…')}
      <button type="button" class="link" data-a="modo-de-entrar" data-m="entrar">voltar</button>`)}`;

const senhaNova = (entrada) => html`<h2 class="t-card">Senha nova</h2>
    ${formulario(html`<p class="t-muted">Escolhe a senha nova da sua conta.</p>
      ${campoSenha(entrada, 'Senha nova', true)}${erroDe(entrada)}${botao(entrada, 'Salvar a senha nova', 'Salvando…')}`)}`;

const modoNaAba = (modo, aberto, titulo) => html`<button class="tp${modo === aberto ? ' on' : ''}" aria-pressed="${modo === aberto}" data-a="modo-de-entrar" data-m="${modo}">${titulo}</button>`;

function entrarOuCriar(entrada) {
  const criando = entrada.modo === 'criar';
  return html`<div class="tech-pick auth-tabs" role="group" aria-label="Entrar ou criar conta">
      ${modoNaAba('entrar', entrada.modo, 'Entrar')}
      ${modoNaAba('criar', entrada.modo, 'Criar conta')}
    </div>
    ${formulario(html`${campoEmail(entrada)}${criando ? campoCelular(entrada) : ''}${campoSenha(entrada, 'Senha', criando)}
      ${erroDe(entrada)}${criando ? botao(entrada, 'Criar minha conta', 'Criando a conta…') : botao(entrada, 'Entrar', 'Entrando…')}
      ${criando
    ? html`<p class="t-note">Com a conta, seus treinos ficam guardados mesmo se você trocar de celular.</p>`
    : html`<button type="button" class="link" data-a="modo-de-entrar" data-m="esqueci">esqueci a senha</button>`}`)}`;
}

const CONTEUDO = { enviado, esqueci, 'senha-nova': senhaNova };

export function desenha({ entrada }) {
  const conteudo = CONTEUDO[entrada.modo];
  return html`<header class="cover-band auth-top">
    <img class="logo" src="/logo.svg" alt="" width="72" height="72">
    <div class="cover-title"><h1 class="t-hero">Bloquinho</h1><p class="cover-sub">caderno de treino: séries, técnicas, cardio e o que mais você fizer</p></div>
  </header>
  <section class="card hand auth${conteudo ? ' auth--solo' : ''}" style="${torto('auth', 0.5)}">${(conteudo || entrarOuCriar)(entrada)}</section>`;
}
