# Projeto Integrador APONTI - Turma 4 (Trilha de QA & Engenharia de Testes)

Este repositorio publico consolida o historico oficial de contribuicoes, testes automatizados, relatorios de qualidade e pipelines de CI desenvolvidos pelos squads de **QA & Engenharia de Testes** da **Turma 4** no Projeto Integrador APONTI (GastroCore ERP).

## Estrutura das Equipes

Todo o material esta organizado por squad:

### Suites de Testes e Relatorios (`tests/squads/`)
- `tests/squads/qa-1/`: Squad QA-1 (Sprints 1 a 4)
- `tests/squads/qa-2/`: Squad QA-2 (Sprints 1 a 4)
- `tests/squads/qa-3/`: Squad QA-3 (Sprints 1 a 4)
- `tests/squads/qa-4/`: Squad QA-4 (Sprints 1 a 4)
- `tests/squads/qa-5/`: Squad QA-5 (Sprints 1 a 4)

### Pipelines de CI (`.github/workflows/`)
- `.github/workflows/qa-1-ci.yml`
- `.github/workflows/qa-2-ci.yml`
- `.github/workflows/qa-3-ci.yml`
- `.github/workflows/qa-4-ci.yml`
- `.github/workflows/qa-5-ci.yml`

## Laboratorio de Desenvolvimento (PRs, Issues e Execucoes de CI)

O fluxo completo de Pull Requests, Issues do Kanban, revisoes tecnicas e execucoes reais das pipelines de CI Gate foi conduzido no repositorio privado do laboratorio:

- **CESIC-Tecnologias/gastrocore-aponti-lab:** https://github.com/CESIC-Tecnologias/gastrocore-aponti-lab

## Nota de Seguranca

Este espelho publico preserva os commits originais (datas, mensagens e autoria dos alunos) exclusivamente das pastas de QA (`tests/squads/qa-*`) e dos workflows criados pelas equipes (`.github/workflows/qa-*.yml`). O codigo-fonte proprietario da aplicacao, workflows internos e credenciais de ambiente nao sao publicados aqui. O GitHub Actions permanece desativado neste espelho publico para evitar execucoes sem o codigo da aplicacao e sem os secrets de ambiente.
