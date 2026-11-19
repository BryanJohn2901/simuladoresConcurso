# Simulado Soldado PM-SP (VUNESP)

Simulados da prova objetiva de Soldado PM-SP com questões reais da VUNESP (gabarito definitivo), cronômetro de 5 h, correção por disciplina e histórico salvo no navegador.

## Rodar localmente

Requer Node.js 20 ou mais novo.

```bash
npm install
npm run dev        # abre em http://localhost:5173
```

Outros comandos:

```bash
npm run validar    # confere os arquivos de prova em src/data/provas/
npm run build      # gera a versão de produção em dist/
npm run preview    # serve o dist/ localmente
```

## Subir na Vercel

1. Envie o repositório para o GitHub (ou GitLab/Bitbucket).
2. Na Vercel: **Add New → Project**, importe o repositório.
3. A Vercel detecta Vite sozinha (o `vercel.json` já define `npm run build` e a pasta `dist`). Clique em **Deploy**.

Cada novo push na branch principal publica de novo automaticamente.

## Trocar ou adicionar provas

Veja o passo a passo no [CLAUDE.md](CLAUDE.md). Resumo: criar o JSON em `src/data/provas/`, registrar em `src/data/provas/index.ts`, rodar `npm run validar` e `npm run build`.
