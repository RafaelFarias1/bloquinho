// O sono, a comida e as marcas dos hábitos entre o aparelho e a conta. O banco troca a coluna inteira, sem juntar como faz com os copos: quem junta é o app.
// Por isso cada linha só sobe se ainda é a que o app viu. Se outro aparelho gravou nela no meio, o app olha e junta de novo.

/**
 * coluna é o nome no banco. desde() diz de qual dia em diante olhar, porSubir() as linhas que faltam, e confirma(linhas, inicio) junta o que a conta tem desde o dia inicio.
 * quem e saiu são da TrocaDosCuidados. Diz se tudo o que faltava subiu: se não, alguma linha mudou no meio.
 */
export async function trocaColuna(nuvem, { conta, avisa }, saiu, { coluna, desde, porSubir, confirma }) {
  const inicio = desde(), daConta = await nuvem.colunaDesde(coluna, conta, inicio);
  if (saiu()) return true;
  if (confirma(daConta, inicio)) avisa();
  const quandoVi = new Map(daConta.map(({ dia, updated_at }) => [dia, updated_at]));
  let todas = true;
  for (const linha of porSubir()) {
    const subiu = await nuvem.gravaColuna(coluna, conta, linha, quandoVi.get(linha.dia));
    if (saiu()) return true;
    if (subiu) confirma([linha]);
    else todas = false;
  }
  return todas;
}
