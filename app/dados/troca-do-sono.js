// O sono entre o aparelho e a conta. O banco troca a coluna inteira, sem juntar como faz com os copos: quem junta é o app.
// Por isso cada linha só sobe se ainda é a que o app viu. Se outro aparelho gravou nela no meio, o app olha e junta de novo.
import { confirmaSono, sonoDesde, sonoPorSubir } from './sono.js';

/** quem e saiu são da TrocaDosCuidados. Diz se tudo o que faltava subiu: se não, alguma linha mudou no meio. */
export async function trocaSono(nuvem, { conta, avisa }, saiu) {
  const daConta = await nuvem.sonoDesde(conta, sonoDesde());
  if (saiu()) return true;
  if (confirmaSono(daConta)) avisa();
  const quandoVi = new Map(daConta.map(({ dia, updated_at }) => [dia, updated_at]));
  let todas = true;
  for (const linha of sonoPorSubir()) {
    const subiu = await nuvem.gravaSono(conta, linha, quandoVi.get(linha.dia));
    if (saiu()) return true;
    if (subiu) confirmaSono([linha]);
    else todas = false;
  }
  return todas;
}
