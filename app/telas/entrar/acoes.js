import { desenha, focaDepois } from '../../casca/desenho.js';
import { entraNoCaderno } from '../../casca/entrada.js';
import { entradaEmBranco, estado } from '../../casca/estado.js';
import { vaiPara } from '../../casca/navegacao.js';
import { nuvem } from '../../dados/conta.js';
import { mostraAviso } from '../../pecas/aviso.js';
import { celularCompleto, confereEntrada, mascaraDoCelular } from './campos.js';
import { desenha as desenhaEntrar } from './tela.js';

const abre = (modo, dados) => {
  estado.entrada = { ...entradaEmBranco(), modo, ...dados };
};

const mostraEnviado = (email, recado) => {
  abre('enviado', { email, recado });
  desenha();
};

/** O que o botão grande faz em cada modo. */
const ENVIA = {
  async entrar({ email, senha }) {
    const pessoa = await nuvem.entra(email, senha);
    abre('entrar');
    await entraNoCaderno(pessoa);
  },
  async criar({ email, senha, celular }) {
    const { pessoa, jaEntrou } = await nuvem.criaConta(email, senha, celularCompleto(celular));
    if (!jaEntrou) {
      mostraEnviado(email, `Mandei um link de confirmação pra ${email}. Abre ele e depois entra por aqui.`);
      return;
    }
    abre('entrar');
    await entraNoCaderno(pessoa);
    mostraAviso('Conta criada! O caderno é seu.');
  },
  async esqueci({ email }) {
    await nuvem.mandaLinkDaSenha(email);
    mostraEnviado(email, `Se ${email} tiver conta, chegou um link pra criar uma senha nova. Olha também no spam.`);
  },
  async 'senha-nova'({ senha }) {
    const pessoa = await nuvem.trocaSenha(senha);
    estado.trocandoSenha = false;
    abre('entrar');
    if (estado.caderno.pessoa) vaiPara({ nome: 'hoje' });
    else await entraNoCaderno(pessoa);
    mostraAviso('Senha nova salva.');
  },
};

async function envia(formulario) {
  const { entrada } = estado, campo = (id) => formulario.querySelector(id)?.value;
  if (entrada.ocupada) return;
  entrada.email = (campo('#aEmail') || entrada.email).trim().toLowerCase();
  entrada.senha = campo('#aPass') ?? '';
  entrada.celular = campo('#aPhone') ?? entrada.celular;
  const errado = confereEntrada(entrada);
  if (errado) {
    entrada.erro = errado.recado;
    focaDepois(errado.campo);
    desenha();
    return;
  }
  entrada.ocupada = true;
  entrada.erro = '';
  desenha();
  try {
    await ENVIA[entrada.modo](entrada);
  } catch (erro) {
    estado.entrada.ocupada = false;
    estado.entrada.erro = nuvem.explicaErro(erro);
    desenha();
  }
}

export const entrar = {
  nome: 'entrar',
  desenha: desenhaEntrar,
  /** Trocar entre Entrar e Criar conta não faz o Kilo cair de novo. */
  momento: ({ entrada: { modo } }) => (modo === 'criar' ? 'entrar' : modo),
  aoTocar: {
    'modo-de-entrar'({ dataset }) {
      const { email, celular } = estado.entrada;
      abre(dataset.m, { email, celular });
      focaDepois('aEmail');
      desenha();
    },
    'mostra-senha'(botao) {
      const campo = document.getElementById('aPass'), escondida = campo.type === 'password';
      campo.type = escondida ? 'text' : 'password';
      botao.textContent = escondida ? 'Esconder' : 'Mostrar';
      botao.setAttribute('aria-pressed', escondida);
    },
  },
  aoEscrever: {
    email({ value }) { estado.entrada.email = value; },
    senha({ value }) { estado.entrada.senha = value; },
    celular(campo) {
      const arrumado = mascaraDoCelular(campo.value);
      if (arrumado !== campo.value) campo.value = arrumado;
      estado.entrada.celular = arrumado;
    },
  },
  aoEnviar: { entrar: envia },
};
