// Confere e arruma o que a pessoa escreve para entrar.

/** O celular no formato do banco, com +55 se faltar o país. null se não parece um celular. */
export function celularCompleto(texto) {
  const escrito = String(texto || '').trim(), digitos = escrito.replace(/\D/g, '');
  if (escrito.startsWith('+')) return digitos.length >= 8 && digitos.length <= 15 && digitos[0] !== '0' ? `+${digitos}` : null;
  const semZero = digitos.replace(/^0+/, '');
  return semZero.length === 10 || semZero.length === 11 ? `+55${semZero}` : null;
}

/** Põe os parênteses e o traço enquanto a pessoa digita. */
export function mascaraDoCelular(texto) {
  if (texto.trim().startsWith('+')) return `+${texto.replace(/\D/g, '').slice(0, 15)}`;
  const d = texto.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  const meio = d.length <= 10 ? 6 : 7;
  return `(${d.slice(0, 2)}) ${d.slice(2, meio)}-${d.slice(meio)}`;
}

/** O primeiro campo errado e o recado, ou null se está tudo certo. */
export function confereEntrada({ modo, email, senha, celular }) {
  if (modo !== 'senha-nova' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { campo: 'aEmail', recado: email ? 'Confere o e-mail.' : 'Falta o e-mail.' };
  if (modo === 'criar' && !celularCompleto(celular)) return { campo: 'aPhone', recado: 'Põe o celular com DDD, tipo (11) 98765-4321.' };
  if (modo === 'entrar' && !senha) return { campo: 'aPass', recado: 'Falta a senha.' };
  if ((modo === 'criar' || modo === 'senha-nova') && senha.length < 6) return { campo: 'aPass', recado: 'A senha precisa de pelo menos 6 caracteres.' };
  return null;
}
