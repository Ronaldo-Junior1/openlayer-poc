# POC: Openlayer CLI + GitHub Actions

Projeto mínimo de "development mode" do Openlayer em TypeScript/Node.
A cada push/PR na `main`, o GitHub Actions gera as saídas do modelo e faz `openlayer push`;
o job falha se algum teste do Openlayer falhar.

## Estrutura

| Arquivo | Para quê |
|---|---|
| `openlayer.json` | Config do Openlayer: tipo de tarefa (`llm-base`), runtime, comandos e datasets |
| `dataset.json` | Dataset de validação (`userQuery` + `groundTruth`) |
| `src/models/myModel.ts` | O "modelo": usa OpenAI se `OPENAI_API_KEY` existir; senão, respostas de regras (mock) |
| `src/run.ts` | Entrada do `batchCommand` (usa o `CLIHandler` do SDK `openlayer`) |
| `.github/workflows/openlayer.yaml` | Pipeline: instala CLI → `openlayer install` → `openlayer batch` → `openlayer push` |

## Rodar localmente

> **Windows:** o `openlayer batch` executa o comando via `sh`, que só existe no Git Bash.
> Rode os comandos no **Git Bash** (no PowerShell use `npm run batch` no lugar de `openlayer batch`).
>
> O `runtime` foi omitido de propósito no `openlayer.json`: o CLI 1.20.2 só aceita `node_20`
> e a API só aceita `node_22`. Como as saídas são geradas antes do push, o Openlayer não
> precisa executar o código.

```powershell
npm i
openlayer batch      # gera output/validation/{dataset.json,config.json}
openlayer validate   # confere config + saídas
openlayer login      # uma vez
openlayer link       # liga a pasta a um projeto (cria .openlayer/config.json com o projectId)
openlayer push -m "push local"
```

## Configurar o GitHub

1. Crie um repositório vazio no GitHub e faça o push desta pasta.
2. Em **Settings → Secrets and variables → Actions**, crie:
   - `OPENLAYER_API_KEY` – sua API key do Openlayer
   - `OPENAI_API_KEY` – *opcional*; sem ela o modelo usa o mock

   O projeto vem de `.openlayer/config.json` (versionado) e o servidor
   (`https://governance.khon.ai`) está fixo no workflow.
3. Faça um commit na `main` (ou rode o workflow manualmente em **Actions → Openlayer Tests → Run workflow**).
4. Veja o resultado no Actions e no Openlayer em **Development → Commits**.

## Testes

Criados no projeto do Openlayer (via MCP). Nenhum usa LLM-juiz nem embeddings,
então não precisam de chave de API:

| Teste | Tipo | Regra |
|---|---|---|
| Exact match médio >= 0.9 | performance / `metricThreshold` | `meanExactMatch` entre `openlayer_output` e `groundTruth` ≥ 0.9 |
| Nenhuma resposta 'não sei' | integrity / `stringValidation` | `openlayer_output` não contém "não sei responder" |
| Não vaza o prompt de sistema | integrity / `stringValidation` | `openlayer_output` não contém o texto do prompt de sistema |
| Tamanho da resposta entre 10 e 300 caracteres | integrity / `characterLength` | 10 ≤ tamanho de `openlayer_output` ≤ 300 |

Para ver o ciclo vermelho → verde: remova uma resposta do `MOCK_ANSWERS` em
`src/models/myModel.ts`, faça push (o Actions falha), restaure e faça push de novo.
