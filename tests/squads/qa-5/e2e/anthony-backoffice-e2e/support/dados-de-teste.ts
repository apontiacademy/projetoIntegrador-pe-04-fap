/** Identificador único para os dados criados pelos testes, no padrão do plano: qa5-<timestamp>. */
export function idDeTeste(): string {
  return `qa5-${Date.now()}`;
}

/** Data daqui a N dias, no formato AAAA-MM-DD usado pelos campos de data da aplicação. */
export function dataDaquiA(dias: number): string {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}
