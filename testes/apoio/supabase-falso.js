// Um Supabase de mentira, inteiro na memória: contas, tabelas e as regras do banco que importam para a troca.
// Nada aqui fala com a internet nem usa conta de verdade.
import { juntaCopos } from '../../app/nucleo/agua.js';

const TABELAS = ['workouts', 'exercises', 'sessions', 'exercise_logs', 'cuidados'];
/** De quem cada linha depende: sem o dono, o banco recusa. Apagado o dono, a linha vai junto. */
const DONO = { exercises: ['workout_id', 'workouts'], exercise_logs: ['session_id', 'sessions'] };
const DATAS = ['started_at', 'closed_at', 'done_at'];

const copia = (valor) => (valor === undefined ? undefined : JSON.parse(JSON.stringify(valor)));
/** O jsonb do Postgres devolve as chaves em outra ordem, e as datas voltam com +00:00. */
const comoOBancoGuarda = (linha) => Object.fromEntries(Object.entries(copia(linha)).map(([coluna, valor]) => {
  if (DATAS.includes(coluna) && valor) return [coluna, valor.replace('Z', '+00:00')];
  if (valor && typeof valor === 'object' && !Array.isArray(valor)) return [coluna, Object.fromEntries(Object.entries(valor).reverse())];
  return [coluna, valor];
}));

/** semCuidados é o banco antes de o dono aplicar a mudança: a tabela dos cuidados não existe. */
export function criaBanco() {
  const banco = { contas: [], perfis: [], tabelas: Object.fromEntries(TABELAS.map((nome) => [nome, []])), semInternet: false, semCuidados: false, pedidos: [] };
  /** Roda antes de cada pedido. Serve para mudar algo no meio de uma troca. */
  banco.antesDe = () => {};
  banco.criaConta = (email, senha, telefone = null) => {
    const n = banco.contas.length + 1, conta = { id: `pessoa-${n}`, email, senha, identities: [{}] };
    banco.contas.push(conta);
    banco.perfis.push({ id: conta.id, tenant_id: `caderno-${n}`, email, phone: telefone, settings: {} });
    return conta;
  };
  banco.linhas = (tabela, email) => {
    const { tenant_id: caderno } = banco.perfis.find((perfil) => perfil.email === email);
    return banco.tabelas[tabela].filter((linha) => linha.tenant_id === caderno);
  };
  return banco;
}

const mesmaLinha = (a, b) => a.tenant_id === b.tenant_id && a.id === b.id;

let vezes = 0;
/** Como o updated_at do banco: muda a cada gravação da linha. */
const marcaAHora = (linha) => Object.assign(linha, { updated_at: `2026-10-24T10:00:00.${String(++vezes).padStart(6, '0')}+00:00` });

/** Como o gatilho junta_agua, do banco: a linha nova se junta com a que já está lá. */
function gravaCuidados(banco, novas) {
  for (const nova of novas) {
    const linha = banco.tabelas.cuidados.find(({ user_id: conta, dia }) => conta === nova.user_id && dia === nova.dia);
    if (linha) marcaAHora(linha).agua = juntaCopos(linha.agua, copia(nova.agua));
    else banco.tabelas.cuidados.push(marcaAHora({ agua: {}, sono: null, ...comoOBancoGuarda(nova) }));
  }
  return { data: null, error: null };
}

/** Só a tabela dos cuidados usa: a linha que já existe não é trocada. */
function poeLinha(banco, nova) {
  const jaTem = banco.tabelas.cuidados.some(({ user_id: conta, dia }) => conta === nova.user_id && dia === nova.dia);
  return jaTem ? { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint' } } : gravaCuidados(banco, [nova]);
}

function grava(banco, tabela, novas) {
  const [coluna, pai] = DONO[tabela] || [];
  for (const nova of novas) {
    if (pai && !banco.tabelas[pai].some((linha) => mesmaLinha(linha, { ...nova, id: nova[coluna] }))) {
      return { data: null, error: { code: '23503', message: `${tabela}: violates foreign key constraint` } };
    }
    const lugar = banco.tabelas[tabela].findIndex((linha) => mesmaLinha(linha, nova));
    if (lugar >= 0) banco.tabelas[tabela][lugar] = comoOBancoGuarda(nova);
    else banco.tabelas[tabela].push(comoOBancoGuarda(nova));
  }
  return { data: null, error: null };
}

function apaga(banco, tabela, vale) {
  const vao = banco.tabelas[tabela].filter(vale);
  banco.tabelas[tabela] = banco.tabelas[tabela].filter((linha) => !vale(linha));
  for (const [filha, [coluna, pai]] of Object.entries(DONO)) {
    if (pai !== tabela) continue;
    for (const { tenant_id: caderno, id } of vao) apaga(banco, filha, (linha) => linha.tenant_id === caderno && linha[coluna] === id);
  }
  return { data: null, error: null };
}

/** Um pedido a uma tabela, montado aos poucos como no Supabase e enviado no await. */
class Pedido {
  constructor(banco, tabela) {
    Object.assign(this, { banco, tabela, acao: 'le', filtros: [], de: 0, ate: Infinity, um: false });
  }

  select() { return this; }
  order() { return this; }
  eq(coluna, valor) { this.filtros.push((linha) => linha[coluna] === valor); return this; }
  gte(coluna, valor) { this.filtros.push((linha) => linha[coluna] >= valor); return this; }
  in(coluna, valores) { this.filtros.push((linha) => valores.includes(linha[coluna])); return this; }
  range(de, ate) { return Object.assign(this, { de, ate }); }
  single() { return Object.assign(this, { um: true }); }
  upsert(dados) { return Object.assign(this, { acao: 'grava', dados }); }
  update(dados) { return Object.assign(this, { acao: 'muda', dados }); }
  insert(dados) { return Object.assign(this, { acao: 'poe', dados }); }
  delete() { return Object.assign(this, { acao: 'apaga' }); }

  async then(pronto, falhou) {
    await null;
    return this.responde().then(pronto, falhou);
  }

  async responde() {
    const { banco, tabela, acao, dados } = this, vale = (linha) => this.filtros.every((filtro) => filtro(linha));
    await banco.antesDe({ tabela, acao });
    banco.pedidos.push({ tabela, acao, quantos: dados?.length });
    if (banco.semInternet) return { data: null, error: { message: 'TypeError: Failed to fetch' } };
    if (tabela === 'cuidados' && banco.semCuidados) return { data: null, error: { code: 'PGRST205', message: "Could not find the table 'public.cuidados' in the schema cache" } };
    if (tabela === 'cuidados' && acao === 'grava') return gravaCuidados(banco, dados);
    if (acao === 'poe') return poeLinha(banco, dados);
    if (acao === 'grava') return grava(banco, tabela, dados);
    if (acao === 'apaga') return apaga(banco, tabela, vale);
    const linhas = (tabela === 'profiles' ? banco.perfis : banco.tabelas[tabela]).filter(vale);
    if (acao === 'muda') linhas.forEach((linha) => Object.assign(tabela === 'cuidados' ? marcaAHora(linha) : linha, comoOBancoGuarda(dados)));
    return { data: copia(this.um ? linhas[0] : linhas.slice(this.de, this.ate + 1)), error: null };
  }
}

/** O que o app encontra em globalThis.supabase. */
export function criaSupabaseFalso(banco) {
  return {
    createClient(_, __, { auth: { storageKey } }) {
      let escuta = () => {};
      const entra = (conta) => {
        const user = { id: conta.id, email: conta.email, identities: conta.identities }, session = { user };
        localStorage.setItem(storageKey, JSON.stringify(session));
        escuta('SIGNED_IN', session);
        return { data: { user, session }, error: null };
      };
      /** Como quando a pessoa troca a senha em outro aparelho. */
      banco.acabaSessao = () => {
        localStorage.removeItem(storageKey);
        escuta('SIGNED_OUT', null);
      };
      /** A pessoa abriu o link do e-mail para criar uma senha nova. */
      banco.abreLinkDaSenha = (email) => {
        const { id } = banco.contas.find((conta) => conta.email === email), session = { user: { id, email } };
        localStorage.setItem(storageKey, JSON.stringify(session));
        escuta('PASSWORD_RECOVERY', session);
      };
      const semRede = async () => (banco.semInternet ? { data: {}, error: { message: 'Failed to fetch' } } : null);
      return {
        from: (tabela) => new Pedido(banco, tabela),
        auth: {
          async signUp({ email, password, options }) {
            if (banco.contas.some((conta) => conta.email === email)) return { data: {}, error: { code: 'user_already_exists' } };
            return await semRede() || entra(banco.criaConta(email, password, options.data.phone));
          },
          async signInWithPassword({ email, password }) {
            const conta = banco.contas.find((uma) => uma.email === email && uma.senha === password);
            return await semRede() || (conta ? entra(conta) : { data: {}, error: { code: 'invalid_credentials' } });
          },
          async signOut() {
            banco.acabaSessao();
            return { error: null };
          },
          async resetPasswordForEmail() { return await semRede() || { data: {}, error: null }; },
          async updateUser({ password }) {
            const conta = banco.contas.find(({ id }) => id === JSON.parse(localStorage.getItem(storageKey)).user.id);
            conta.senha = password;
            return { data: { user: conta }, error: null };
          },
          onAuthStateChange(funcao) { escuta = funcao; },
        },
      };
    },
  };
}
