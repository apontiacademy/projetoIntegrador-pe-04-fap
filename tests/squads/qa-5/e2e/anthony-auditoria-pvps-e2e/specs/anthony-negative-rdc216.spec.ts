import { CardapioPage } from '../pages/cardapio.page';
import { EstoquePage } from '../pages/estoque.page';
import { cardapioSimulado, idDeTeste, insumoSimulado, type CardapioSimulado } from '../support/dados-simulados';
import { expect, test } from '../support/fixtures';

/*
 * Sprint 3 - Casos negativos (item 2 da divisão da QA Leader): trava "Auditoria: Bloqueada" no
 * cardápio e baixa PVPS por ordem de validade.
 *
 * Nenhum teste grava no banco do Lab: cardápios e insumos são simulados no navegador e as gravações
 * são respondidas pelo próprio teste (ver support/banco-simulado.ts).
 *
 * Os testes marcados com test.fail descrevem o comportamento esperado de uma dúvida ainda em aberto
 * e falham hoje de propósito. No relatório eles aparecem como "falha esperada". Quando o sistema for
 * corrigido, o Playwright acusa "passou inesperadamente": aí é só trocar test.fail por test.
 */

test.describe('Trava de auditoria do cardápio', { tag: ['@negativo', '@auditoria'] }, () => {
  // A nutricionista edita cardápios, mas não exclui (canDeleteRecords é só de admin e gerente).
  // Por isso os testes conferem o botão Editar; o Excluir pede outro perfil, que não está no .env.local.
  test.use({ perfil: 'nutricionista' });

  let cardapio: CardapioPage;
  let cardapioDeOntem: CardapioSimulado;
  let cardapioDeHoje: CardapioSimulado;
  let cardapioDeAmanha: CardapioSimulado;

  test.beforeEach(async ({ page, banco, calendario, usuario }) => {
    // Dado: um cardápio ontem, um hoje e um amanhã, na unidade da nutricionista
    const id = idDeTeste();
    const unidade = usuario.unitId === 'all' ? 'unit-industrial' : usuario.unitId;
    cardapioDeOntem = cardapioSimulado(id, calendario.daquiA(-1), unidade);
    cardapioDeHoje = cardapioSimulado(id, calendario.hoje, unidade);
    cardapioDeAmanha = cardapioSimulado(id, calendario.daquiA(1), unidade);
    banco.simular(
      'daily_menu_plans',
      [cardapioDeOntem, cardapioDeHoje, cardapioDeAmanha].map((c) => c.linha)
    );

    cardapio = new CardapioPage(page, calendario.hoje);
    await cardapio.abrir(cardapioDeHoje.prato);
  });

  test('bloquear a auditoria tira o Editar só dos cardápios de dias anteriores a hoje', async () => {
    // Dado: a auditoria liberada, com o Editar nos cardápios de ontem e de hoje
    await expect(cardapio.botaoTrava).toHaveAttribute('aria-pressed', 'false');
    await cardapio.mostrarSemanaDe(cardapioDeOntem.data);
    await expect(cardapio.botaoEditar(cardapio.cartao(cardapioDeOntem.prato))).toBeVisible();

    // Quando: bloqueio a auditoria
    await cardapio.bloquearAuditoria();

    // Então: o cardápio de ontem continua na tela, mas sem o botão Editar
    await expect(cardapio.cartao(cardapioDeOntem.prato)).toBeVisible();
    await expect(cardapio.botaoEditar(cardapio.cartao(cardapioDeOntem.prato))).toHaveCount(0);

    // E: hoje e amanhã continuam editáveis. A trava vale para datas ANTERIORES a hoje
    // (dateStr < hoje), então hoje é o limite e não pode ser bloqueado.
    await cardapio.mostrarSemanaDe(cardapioDeHoje.data);
    await expect(cardapio.botaoEditar(cardapio.cartao(cardapioDeHoje.prato))).toBeVisible();
    await cardapio.mostrarSemanaDe(cardapioDeAmanha.data);
    await expect(cardapio.botaoEditar(cardapio.cartao(cardapioDeAmanha.prato))).toBeVisible();
  });

  test('a trava continua ligada depois de recarregar a página, e liberar devolve o Editar', async () => {
    // Dado: a auditoria bloqueada
    await cardapio.bloquearAuditoria();

    // Quando: recarrego a página
    await cardapio.recarregar();

    // Então: a trava continua ligada e o cardápio de ontem continua sem o Editar
    await expect(cardapio.botaoTrava).toHaveAttribute('aria-pressed', 'true');
    await cardapio.mostrarSemanaDe(cardapioDeOntem.data);
    await expect(cardapio.cartao(cardapioDeOntem.prato)).toBeVisible();
    await expect(cardapio.botaoEditar(cardapio.cartao(cardapioDeOntem.prato))).toHaveCount(0);

    // Quando: libero a auditoria
    await cardapio.liberarAuditoria();

    // Então: o cardápio de ontem volta a ter o Editar
    await expect(cardapio.botaoEditar(cardapio.cartao(cardapioDeOntem.prato))).toBeVisible();
  });

  test.fail(
    'com a auditoria bloqueada, replicar um cardápio para um dia anterior a hoje não pode gravar nada',
    {
      tag: '@duvida',
      annotation: {
        type: 'dúvida',
        description:
          'A trava só esconde Editar e Excluir. "Replicar para outra data" continua disponível e grava um ' +
          'cardápio numa data já auditada (MenuPlanningView.tsx, handleExecuteSingleReplication não confere a trava). ' +
          'Esperado a confirmar com a QA Leader: bloquear a gravação em dias anteriores a hoje.',
      },
    },
    async ({ banco, calendario }) => {
      const anteontem = calendario.daquiA(-2);

      // Dado: a auditoria bloqueada
      await cardapio.bloquearAuditoria();

      // Quando: replico o cardápio de hoje para anteontem, um dia fechado pela auditoria
      await cardapio.replicarPara(cardapio.cartao(cardapioDeHoje.prato), anteontem);

      // Então: nenhum cardápio é gravado para anteontem
      const gravados = await banco.aguardarGravacoesEm('daily_menu_plans', 2_000);
      expect(
        gravados.filter((linha) => linha.date_str === anteontem),
        'cardápios gravados num dia fechado pela auditoria'
      ).toEqual([]);

      // E: nenhuma cópia do cardápio aparece em anteontem
      await cardapio.mostrarSemanaDe(anteontem);
      await expect(cardapio.cartao(cardapioDeHoje.prato).filter({ hasText: anteontem })).toHaveCount(0);
    }
  );
});

test.describe('Baixa PVPS por ordem de validade', { tag: ['@negativo', '@pvps', '@rdc216'] }, () => {
  test.use({ perfil: 'estoquista' });

  let estoque: EstoquePage;

  test.beforeEach(async ({ page }) => {
    estoque = new EstoquePage(page);
  });

  // Regra do saida-pvps.feature da Sprint 1 (@CT07): a saída só é registrada com quantidade maior que zero.
  for (const quantidade of [0, -5]) {
    test(`saída com quantidade ${quantidade} é recusada e não mexe no estoque`, async ({ banco, calendario }) => {
      // Dado: um insumo com um lote de 8 kg
      const nome = `${idDeTeste()} quantidade ${quantidade}`;
      banco.simular('ingredients', [
        insumoSimulado(calendario, nome, [{ numero: 'L-UNICO', quantidade: 8, venceEmDias: 20 }]),
      ]);
      await estoque.abrirCom(nome);

      // Quando: tento registrar uma saída com a quantidade inválida
      const formulario = await estoque.preencherSaida(nome, quantidade, `Requisição ${nome}`);
      await formulario.getByRole('button', { name: 'Registrar no Kardex' }).click();

      // Então: o formulário continua aberto, com a quantidade abaixo do mínimo (0,1)
      await expect(formulario).toBeVisible();
      expect(await estoque.quantidadeAbaixoDoMinimo(formulario)).toBe(true);

      // E: nada foi gravado, e o lote e o Kardex do item continuam como estavam
      await estoque.cancelar(formulario);
      expect(banco.gravadasEm('ingredients')).toEqual([]);
      expect(banco.gravadasEm('stock_movements')).toEqual([]);
      const gaveta = await estoque.abrirLotesDe(nome);
      expect(await estoque.lerLotes(gaveta)).toEqual({ 'L-UNICO': 8 });
      await expect(gaveta).toContainText('Histórico Kardex do Item (0)');
    });
  }

  // Regra do saida-pvps.feature da Sprint 1 (@CT06): lote sem saldo é ignorado na baixa.
  test('lote sem saldo fica fora da baixa, mesmo sendo o primeiro a vencer', async ({ banco, calendario }) => {
    // Dado: três lotes fora da ordem de validade, e o que vence primeiro está sem saldo
    const nome = `${idDeTeste()} lote esgotado`;
    banco.simular('ingredients', [
      insumoSimulado(calendario, nome, [
        { numero: 'L-DEPOIS', quantidade: 20, venceEmDias: 40 },
        { numero: 'L-ESGOTADO', quantidade: 0, venceEmDias: 2 },
        { numero: 'L-PROXIMO', quantidade: 10, venceEmDias: 10 },
      ]),
    ]);
    await estoque.abrirCom(nome);

    // Quando: registro uma saída de 4 kg
    const motivo = `Requisição ${nome}`;
    await estoque.registrarSaida(nome, 4, motivo);

    // Então: a baixa pula o lote sem saldo e sai do próximo a vencer, que fica com 6 kg
    const gaveta = await estoque.abrirLotesDe(nome);
    expect(await estoque.lerLotes(gaveta)).toEqual({ 'L-ESGOTADO': 0, 'L-PROXIMO': 6, 'L-DEPOIS': 20 });
    await estoque.fecharGaveta(gaveta);

    // E: o Kardex registra a saída só do lote que tinha saldo
    expect(await estoque.lerMovimentacoes(motivo)).toEqual([
      { lotes: 'L-PROXIMO', quantidade: 4, saldoAnterior: 30, saldoNovo: 26 },
    ]);
  });

  test.fail(
    'a saída não consome lote vencido (RDC 216)',
    {
      tag: '@duvida',
      annotation: {
        type: 'dúvida D1',
        description:
          'stockRules.ts descreve o insumo vencido como "Bloqueio de uso imediato" (ANVISA RDC 216), mas ' +
          'consumeStockPVPS ordena os lotes por validade e baixa o vencido primeiro. Mesma dúvida D1 da Sprint 1, ' +
          'ainda sem resposta da QA Leader.',
      },
    },
    async ({ banco, calendario }) => {
      // Dado: um lote vencido há 3 dias (5 kg) e um lote dentro da validade (20 kg)
      const nome = `${idDeTeste()} lote vencido`;
      banco.simular('ingredients', [
        insumoSimulado(calendario, nome, [
          { numero: 'L-VALIDO', quantidade: 20, venceEmDias: 30 },
          { numero: 'L-VENCIDO', quantidade: 5, venceEmDias: -3 },
        ]),
      ]);
      await estoque.abrirCom(nome);

      // Quando: registro uma saída de 3 kg
      await estoque.registrarSaida(nome, 3, `Requisição ${nome}`);

      // Então: o lote vencido continua com os 5 kg, porque não pode ir para a produção
      const gaveta = await estoque.abrirLotesDe(nome);
      const lotes = await estoque.lerLotes(gaveta);
      expect(lotes['L-VENCIDO'], 'saldo do lote vencido depois da saída').toBe(5);
    }
  );

  test.fail(
    'a saída maior que o saldo não registra no Kardex mais do que havia',
    {
      tag: '@duvida',
      annotation: {
        type: 'dúvida D4',
        description:
          'Com 15 kg em estoque, uma saída de 16 kg zera o saldo, mas o Kardex registra -16,0 kg ' +
          '(Saldo: 15,0 -> 0,0 kg). handleConfirmAdjust ignora o remainingShortage da baixa PVPS. ' +
          'Mesma dúvida D4 da Sprint 1: bloquear ou alertar? Qualquer das duas mantém o Kardex coerente.',
      },
    },
    async ({ banco, calendario }) => {
      // Dado: um insumo com 15 kg em dois lotes
      const nome = `${idDeTeste()} saida maior`;
      banco.simular('ingredients', [
        insumoSimulado(calendario, nome, [
          { numero: 'L-A', quantidade: 10, venceEmDias: 40 },
          { numero: 'L-B', quantidade: 5, venceEmDias: 10 },
        ]),
      ]);
      await estoque.abrirCom(nome);

      // Quando: registro uma saída de 16 kg, 1 kg a mais do que existe
      const motivo = `Requisição ${nome}`;
      await estoque.registrarSaida(nome, 16, motivo);

      // Então: se a saída foi registrada, a quantidade no Kardex é a que de fato saiu do saldo
      for (const movimentacao of await estoque.lerMovimentacoes(motivo)) {
        expect(movimentacao.quantidade, 'quantidade da saída x saldo que havia').toBeLessThanOrEqual(
          movimentacao.saldoAnterior
        );
        expect(movimentacao.quantidade).toBe(movimentacao.saldoAnterior - movimentacao.saldoNovo);
      }
    }
  );
});
