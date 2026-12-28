// Os erros da conta em português.
const texto = (erro) => String((erro && (erro.message || erro.error_description)) || '');

export const semInternet = (erro) => !navigator.onLine
  || /fetch|network|load failed|timeout|offline/i.test(String(erro && (erro.message || erro)));

/** O banco ainda não tem a tabela: o dono aplica a mudança depois. */
export const faltaATabela = (erro) => ['42P01', 'PGRST205'].includes(erro?.code);

/** Outro aparelho criou a mesma linha antes. */
export const jaExiste = (erro) => erro?.code === '23505';

const CONHECIDOS = [
  { codigos: ['invalid_credentials'], acha: /invalid login credentials/i, frase: 'E-mail ou senha não conferem.' },
  { codigos: ['user_already_exists', 'email_exists'], acha: /already (been )?registered/i, frase: 'Esse e-mail já tem conta. Tenta entrar.' },
  { codigos: ['weak_password'], acha: /password should be/i, frase: 'A senha precisa de pelo menos 6 caracteres.' },
  { codigos: ['email_not_confirmed'], acha: /email not confirmed/i, frase: 'Falta confirmar o e-mail. Olha a sua caixa de entrada.' },
  { codigos: ['email_address_invalid'], acha: /invalid.*email|validate email/i, frase: 'Esse e-mail não parece certo.' },
  { codigos: ['same_password'], frase: 'A senha nova tem que ser diferente da antiga.' },
];

export function explicaErro(erro, pronta = true) {
  const codigo = erro?.code, mensagem = texto(erro), tudo = `${codigo} ${mensagem}`;
  if (!pronta) return 'Não deu pra carregar a conta. Confere a internet e abre o app de novo.';
  if (semInternet(erro)) return 'Sem internet agora. Tenta de novo quando conectar.';
  const conhecido = CONHECIDOS.find(({ codigos, acha }) => codigos.includes(codigo) || acha?.test(mensagem));
  if (conhecido) return conhecido.frase;
  if (/rate limit|too many/i.test(tudo)) return 'Muitas tentativas seguidas. Espera um minutinho.';
  if (/session missing|session_not_found/i.test(tudo)) return 'O link expirou. Pede outro em "esqueci a senha".';
  return 'Não deu certo agora. Tenta de novo.';
}
