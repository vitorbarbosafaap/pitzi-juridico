# Acompanhamento jurídico · Pitzi

Plataforma de Legal Ops para a carteira de contencioso: dashboard de análise, gestão de casos em kanban e dois recursos de IA (geração de subsídios e análise de contratos), implementada em React + TypeScript + Vite, com funções serverless para a integração com a API da Claude (Anthropic).

## Abas

- **Dashboard** — visão geral, risco/exposição, sinistros, PROCON/Senacon, prazos críticos, tabela de processos e desempenho por escritório.
- **Gestão de casos** — board kanban por status; arraste um card para mudar o status do processo; clique para ver detalhes e uma checklist de tarefas por caso.
- **Subsídios (IA)** — gera minutas (contestação, réplica, parecer de risco etc.) a partir dos dados de um caso, usando a API da Claude.
- **Análise de contratos (IA)** — envie um PDF/DOCX/TXT e receba cláusulas-chave, riscos, obrigações e prazos extraídos pela IA.

Todos os dados (processos, tarefas, histórico de IA) ficam salvos no `localStorage` do navegador — não há banco de dados; é um protótipo funcional, não um sistema multiusuário.

## Uso local

```bash
npm install
cp .env.example .env   # depois edite .env e cole sua ANTHROPIC_API_KEY
npm run dev             # servidor de desenvolvimento em http://localhost:5173
npm run build           # build de produção em dist/
```

Sem a `ANTHROPIC_API_KEY` configurada, o dashboard e o kanban funcionam normalmente — só as telas de IA mostram um aviso pedindo a chave.

O `npm run dev` já roda as rotas `/api/gerar-subsidio` e `/api/analisar-contrato` localmente (ver `vite-plugins/apiDevServer.ts`), sem precisar da CLI da Vercel.

## Deploy (Vercel + GitHub)

1. Este repositório já está no GitHub — é só importar.
2. Em [vercel.com](https://vercel.com), importe o repositório `vitorbarbosafaap/pitzi-juridico`.
3. Em **Settings → Environment Variables**, adicione `ANTHROPIC_API_KEY` (e opcionalmente `ANTHROPIC_MODEL`).
4. Deploy. A cada push no GitHub, a Vercel publica o frontend e as funções serverless em `api/` automaticamente.

## Importação de planilha

O botão "Importar planilha" no cabeçalho aceita arquivos `.xlsx`, `.xls` ou `.csv` com o modelo de colunas descrito no prompt original (`Nº do processo`, `Tipo de demanda`, `Estado / UF`, `Comarca`, `Parte adversa`, `Escritório ou responsável`, `Seguradora envolvida`, `Status`, `Classificação de contingência / risco`, `Valor da causa (R$)`, `Valor de condenação / provisão (R$)`, `Data de distribuição`, `Próximo prazo`, `descrição do prazo`, `Tutela antecipada`, `Pagamento de condenação`). O reconhecimento de colunas é tolerante a variações de acentuação/caixa; colunas não reconhecidas são ignoradas e reportadas. Datas devem estar em `dd/mm/aaaa`. Enquanto nenhum arquivo é importado, a dashboard exibe um dataset de exemplo gerado deterministicamente (`src/data/sampleData.ts`).

## Estrutura

- `src/types.ts` — modelo de dados do processo jurídico, tarefas e histórico de IA
- `src/store/DataStore.tsx` — estado compartilhado entre abas, persistido em localStorage
- `src/data/sampleData.ts` — gerador do dataset de exemplo
- `src/data/importSpreadsheet.ts` — parsing/mapeamento de planilhas importadas
- `src/logic/derive.ts` — filtros, KPIs e agregações do dashboard (puro, sem React)
- `src/pages/` — DashboardPage, CasosPage (kanban), SubsidiosPage, ContratosPage
- `src/components/` — layout, filtros, seções do dashboard e componentes do kanban
- `server/` — lógica de IA compartilhada (prompts, chamada à Anthropic, extração de texto de contratos)
- `api/` — funções serverless da Vercel (thin wrappers sobre `server/`)
- `vite-plugins/apiDevServer.ts` — espelha `api/` durante `npm run dev`
