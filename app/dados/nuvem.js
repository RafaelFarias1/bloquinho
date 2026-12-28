// A conta na nuvem. Só este arquivo fala com o Supabase.
import { NOMES, apaga, leObjeto } from './aparelho.js';
import { SUPABASE } from './configuracao.js';
import { explicaErro, jaExiste } from './erros.js';

const COLUNAS = {
  workouts: 'id,name,position,example',
  exercises: 'id,workout_id,name,tech,blocks,reps,rest,goal,position',
  sessions: 'id,kind,workout_id,name,started_at,closed_at,minutes,note,below,below_reasons,below_note',
  exercise_logs: 'id,session_id,workout_id,exercise_id,done_at,day,name,tech,cfg,load,loads,reps,total,km,verdict,fail_block,next_load',
};
const PAGINA = 1000;

/** O link de "esqueci a senha" chega com o recado no endereço. Precisa ser lido antes de ligar o Supabase, que limpa o endereço. */
function leLink() {
  const recado = new URLSearchParams(location.hash.slice(1));
  const erro = recado.get('error_code') || recado.get('error') || null;
  if (erro) history.replaceState(null, '', location.pathname + location.search);
  return { recuperando: recado.get('type') === 'recovery', erroDoLink: erro };
}

function ligaSupabase() {
  try {
    return globalThis.supabase.createClient(SUPABASE.url, SUPABASE.key, {
      auth: { storageKey: NOMES.entrada, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  } catch {
    return null;
  }
}

async function semErro(pedido) {
  const { data, error } = await pedido;
  if (error) throw error;
  return data;
}

/** O banco responde no máximo uma página por vez. pedido() monta a mesma pergunta, sempre em ordem. */
async function todasAsPaginas(pedido) {
  const linhas = [];
  for (let de = 0; ; de += PAGINA) {
    const pagina = await semErro(pedido().range(de, de + PAGINA - 1));
    linhas.push(...pagina);
    if (pagina.length < PAGINA) return linhas;
  }
}

export class Nuvem {
  #ligacao;

  constructor() {
    Object.assign(this, leLink());
    this.#ligacao = ligaSupabase();
    this.pronta = Boolean(this.#ligacao);
  }

  get #supabase() {
    if (!this.#ligacao) throw new Error('offline');
    return this.#ligacao;
  }

  explicaErro(erro) {
    return explicaErro(erro, this.pronta);
  }

  async criaConta(email, password, phone) {
    const data = await semErro(this.#supabase.auth.signUp({ email, password, options: { data: { phone }, emailRedirectTo: `${location.origin}/` } }));
    // com confirmação de e-mail ligada, e-mail repetido volta como usuário sem identidade
    if (data.user && Array.isArray(data.user.identities) && !data.user.identities.length) throw { code: 'user_already_exists' };
    return { pessoa: data.user, jaEntrou: Boolean(data.session) };
  }

  async entra(email, password) {
    return (await semErro(this.#supabase.auth.signInWithPassword({ email, password }))).user;
  }

  /** Sai só neste aparelho. Mesmo sem internet, a entrada guardada some. */
  async sai() {
    try {
      await this.#ligacao?.auth.signOut({ scope: 'local' });
    } catch {
      // sem internet não dá para avisar a nuvem
    }
    apaga(NOMES.entrada);
  }

  async mandaLinkDaSenha(email) {
    await semErro(this.#supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/` }));
  }

  async trocaSenha(password) {
    return (await semErro(this.#supabase.auth.updateUser({ password }))).user;
  }

  /** O Supabase pede para não ser chamado de dentro do aviso, então o aviso sai depois. */
  escutaEntrada(avisa) {
    this.#ligacao?.auth.onAuthStateChange((evento, sessao) => setTimeout(() => avisa(evento, sessao), 0));
  }

  /** Quem entrou por último neste aparelho, sem precisar de internet. */
  quemEntrou() {
    if (!this.pronta) return null;
    const entrada = leObjeto(NOMES.entrada);
    const pessoa = entrada && (entrada.user || leObjeto(`${NOMES.entrada}-user`)?.user);
    return pessoa?.id ? { id: pessoa.id, email: pessoa.email || '' } : null;
  }

  perfil(conta) {
    return semErro(this.#supabase.from('profiles').select('tenant_id,settings').eq('id', conta).single());
  }

  linhasDe(tabela, caderno) {
    return todasAsPaginas(() => this.#supabase.from(tabela).select(COLUNAS[tabela]).eq('tenant_id', caderno).order('id'));
  }

  gravaLinhas(tabela, caderno, linhas) {
    const comCaderno = linhas.map((linha) => ({ tenant_id: caderno, ...linha }));
    return semErro(this.#supabase.from(tabela).upsert(comCaderno, { onConflict: 'tenant_id,id' }));
  }

  apagaLinhas(tabela, caderno, ids) {
    return semErro(this.#supabase.from(tabela).delete().eq('tenant_id', caderno).in('id', ids));
  }

  /** Os cuidados dos dias de desde em diante: [{ dia, agua }]. */
  cuidadosDesde(conta, desde) {
    return todasAsPaginas(() => this.#supabase.from('cuidados').select('dia,agua').eq('user_id', conta).gte('dia', desde).order('dia'));
  }

  /** O banco junta estas linhas com as que já tem: veja supabase/migrations. */
  gravaCuidados(conta, linhas) {
    return semErro(this.#supabase.from('cuidados').upsert(linhas.map((linha) => ({ user_id: conta, ...linha })), { onConflict: 'user_id,dia' }));
  }

  /** Uma coluna que o banco não junta, como sono, comida ou habitos, com a última vez que cada linha mudou: [{ dia, sono, updated_at }]. */
  colunaDesde(coluna, conta, desde) {
    return todasAsPaginas(() => this.#supabase.from('cuidados').select(`dia,${coluna},updated_at`).eq('user_id', conta).gte('dia', desde).order('dia'));
  }

  /** Grava só se a linha ainda é a de quando, ou se ela continua sem existir. Diz se gravou. */
  async gravaColuna(coluna, conta, { dia, [coluna]: valor }, quando) {
    const cuidados = this.#supabase.from('cuidados');
    if (quando) return (await semErro(cuidados.update({ [coluna]: valor }).eq('user_id', conta).eq('dia', dia).eq('updated_at', quando).select('dia'))).length > 0;
    try {
      await semErro(cuidados.insert({ user_id: conta, dia, [coluna]: valor }));
      return true;
    } catch (erro) {
      if (jaExiste(erro)) return false;
      throw erro;
    }
  }

  gravaAjustes(conta, settings) {
    return semErro(this.#supabase.from('profiles').update({ settings }).eq('id', conta));
  }
}
