/**
 * Datas relativas a hoje, no mesmo fuso do navegador dos testes (timezoneId da config).
 *
 * A trava de auditoria compara a data do cardápio com o "hoje" do navegador, e a validade dos lotes
 * também. Se o teste calculasse as datas no fuso da máquina (ou do CI, em UTC), entre 21h e 0h de
 * Brasília ele estaria um dia à frente da aplicação.
 */
export interface Calendario {
  /** Hoje, no formato AAAA-MM-DD. */
  hoje: string;
  /** Data daqui a N dias (N negativo para o passado), no formato AAAA-MM-DD. */
  daquiA(dias: number): string;
}

/** Nomes usados pela aplicação no campo "dia da semana" do cardápio (getDayOfWeekFromDate). */
const DIAS_DA_SEMANA = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

export function calendarioNoFuso(fuso: string): Calendario {
  // O formato en-CA já sai como AAAA-MM-DD.
  const hoje = new Intl.DateTimeFormat('en-CA', {
    timeZone: fuso,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  return {
    hoje,
    daquiA(dias: number): string {
      const [ano, mes, dia] = hoje.split('-').map(Number);
      // As contas em UTC evitam que o horário de verão de outro fuso pule ou repita um dia.
      return new Date(Date.UTC(ano, mes - 1, dia + dias)).toISOString().slice(0, 10);
    },
  };
}

/** Dia da semana de uma data AAAA-MM-DD, como a aplicação escreve ("Segunda-feira"). */
export function diaDaSemana(data: string): string {
  const [ano, mes, dia] = data.split('-').map(Number);
  return DIAS_DA_SEMANA[new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay()];
}

/** Data AAAA-MM-DD no formato curto que a tela de cardápio mostra ("13/12"). */
export function diaEMes(data: string): string {
  const [, mes, dia] = data.split('-');
  return `${dia}/${mes}`;
}

function emUTC(data: string): Date {
  const [ano, mes, dia] = data.split('-').map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia));
}

/** Segunda-feira da semana de uma data. A tela de cardápio mostra semanas de segunda a domingo. */
export function segundaFeiraDaSemana(data: string): string {
  const dia = emUTC(data);
  const voltar = (dia.getUTCDay() + 6) % 7; // domingo volta 6 dias, segunda volta 0
  dia.setUTCDate(dia.getUTCDate() - voltar);
  return dia.toISOString().slice(0, 10);
}

/** Quantos dias vão de uma data até outra (negativo se a segunda vier antes). */
export function diasEntre(de: string, ate: string): number {
  return Math.round((emUTC(ate).getTime() - emUTC(de).getTime()) / 86_400_000);
}
