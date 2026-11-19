# Simulado Soldado PM-SP (VUNESP) — guia para o Claude Code

Site estático (Vite + React + TypeScript + Tailwind v4) para treinar a **Prova Objetiva (Parte I)** do concurso de Soldado PM / Aluno-Soldado PM da Polícia Militar do Estado de São Paulo, banca **VUNESP** (Edital DP-4/321/26, prova prevista para 28/02/2027). Sem backend: as provas são arquivos JSON no repositório e o progresso/histórico ficam no `localStorage` do navegador. Deploy na Vercel (o dono do projeto faz o deploy; **não faça deploy**).

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor local (http://localhost:5173) |
| `npm run validar` | confere todos os JSON de `src/data/provas/` (sai com código 1 se houver erro) |
| `npm run build` | typecheck (`tsc -b`) + build de produção em `dist/` |
| `npm run preview` | serve o `dist/` |

## Estrutura

```
src/
  types.ts                 tipos + DISTRIBUICAO (ordem/quantidade do edital)
  data/provas/*.json       uma prova por arquivo (id = nome do arquivo)
  data/provas/index.ts     registro das provas exibidas no site
  lib/storage.ts           localStorage com try/catch (progresso por prova + histórico)
  lib/correcao.ts          correção (em branco = erro; habilitado se acertos >= notaMinima)
  lib/rota.ts              roteamento por hash: #/, #/prova/<id>, #/resultado/<id>
  pages/                   Inicio, ProvaView (prova), ResultadoView (correção)
  components/ui.tsx        RichText (**negrito**), Modal, Botao, etiqueta de inédita
public/img/<id-da-prova>/  figuras recortadas dos PDFs
scripts/validar-provas.ts  validador (rodado com tsx)
```

## Regras da prova (edital)

60 questões, alternativas A–E, uma correta, 1 ponto cada (0–60), **mínimo 30** para habilitação, duração oficial **5 h** (no dia real inclui a redação, que não entra no simulado). Ordem e quantidade obrigatórias:

| # | Disciplina (`disciplina`) | Qtde |
|---|---|---|
| 1–20 | Língua Portuguesa e Interpretação de Texto (`portugues`) | 20 |
| 21–35 | Matemática (`matematica`) | 15 |
| 36–50 | Conhecimentos Gerais (`conhecimentos-gerais`) | 15 |
| 51–55 | Noções Básicas de Informática (`informatica`) | 5 |
| 56–60 | Noções de Administração Pública (`administracao-publica`) | 5 |

## Formato dos dados

```jsonc
{
  "id": "vunesp-2026",                 // igual ao nome do arquivo, sem .json
  "titulo": "Simulado 1 — ...",
  "descricao": "...",                  // de onde vêm as questões, o que foi trocado
  "duracaoMinutos": 300,
  "notaMinima": 30,
  "fontes": [{ "descricao": "Caderno ... / Gabarito definitivo ...", "url": "https://..." }],
  "textos": [
    {
      "id": "t1", "titulo": "...",
      "conteudo": "Parágrafo 1...\n\nParágrafo 2 com **trecho destacado**...",
      "fonte": "Autor, veículo, data. Adaptado",
      "imagem": "/img/vunesp-2026/tira.png",   // opcional (tiras/charges); sempre transcreva as falas em "conteudo"
      "imagemAlt": "descrição da imagem"       // opcional
    }
  ],
  "questoes": [
    {
      "id": "q01", "numero": 1,
      "disciplina": "portugues",
      "assunto": "Interpretação de texto",       // usar os tópicos do conteúdo programático abaixo
      "textoId": "t1",                           // ou null
      "enunciado": "...",                        // \n quebra linha; \n\n novo parágrafo; **x** = destaque da prova
      "imagem": null,                            // ou "/img/<id>/arquivo.png" (existe em public/)
      "imagemAlt": "...",                        // opcional
      "alternativas": { "A": "...", "B": "...", "C": "...", "D": "...", "E": "..." },
      "correta": "C",
      "justificativa": "Por que C está certa e, se ajudar, por que a pegadinha está errada. Em Adm. Pública cite o artigo.",
      "origem": "prova",                         // ou "inedita"
      "fonte": "VUNESP 2026 — Aluno-Soldado PM-SP — questão 1"   // inéditas: "Questão inédita (estilo VUNESP) — ..."
    }
  ]
}
```

Convenções de texto:
- Palavras **destacadas** na prova (em negrito no caderno) vão entre `**...**` — o site mostra em negrito sublinhado. Use `scripts`/PyMuPDF para descobrir quais trechos estão em negrito (ver "Dicas" abaixo).
- Lacunas: `________` (ou `___` em frases curtas). Frações: `2/3`. Sinal de menos: `−`.
- Junte as palavras hifenizadas pela quebra de linha do PDF (`produ-\ntiva` → `produtiva`), mantendo hífens reais (`pé-rapado`).
- Tabelas e sistemas de equações: transcreva em texto no enunciado (uma linha por linha da tabela). Se a figura for essencial (geometria, gráfico), recorte a imagem **e** deixe no texto todas as medidas/valores.

## Regras de conteúdo (obrigatórias)

1. **Questões reais**: de provas anteriores de Soldado PM-SP aplicadas pela **VUNESP**, priorizando as mais recentes. Transcrição **fiel** (incluindo textos de apoio e a referência da fonte do texto).
2. **Gabarito definitivo** (pós-recursos), publicado no DOE / site de concursos da PM. Nunca use só o gabarito preliminar.
3. **Não use questões anuladas.** Substitua por outra questão real da mesma disciplina (VUNESP, Soldado PM-SP ou outro concurso VUNESP de nível médio) ou por uma inédita.
4. Descarte questões fora do edital atual (legislação revogada, software/versão fora do edital).
5. **Atualidades**: só fatos dos **6 meses anteriores à publicação do edital** (edital de nov/2026 → a partir de maio/2026). Questões reais de Atualidades antigas ficam desatualizadas: troque por inéditas sobre fatos recentes, **conferindo cada fato na web** (cite a fonte na justificativa).
6. Tópicos que nenhuma prova antiga cobre (Google Workspace, Microsoft Teams, Decreto 68.155/23) podem ter inéditas.
7. Toda questão criada aqui tem `"origem": "inedita"` e a palavra "inédita" na `fonte`; o site mostra a etiqueta “Questão inédita (estilo VUNESP)”. **Nunca** apresente questão criada como se fosse de prova real.
8. Figuras: se der para transcrever sem perder informação, transcreva; senão recorte do PDF para `public/img/<id-da-prova>/`; se nada funcionar, troque a questão.
9. Toda questão tem `justificativa` curta e `fonte`. Em Administração Pública, cite o artigo da lei.
10. Se uma prova ou gabarito não puder ser obtido, **avise o usuário** em vez de inventar. Melhor menos questões bem conferidas do que gabarito errado. Confira o gabarito resolvendo a questão; se discordar do oficial, mantenha o oficial e avise o usuário.

## Conteúdo programático (Anexo B do edital DP-4/321/26)

**Língua Portuguesa:** leitura e interpretação de textos (literários e não literários); sinônimos e antônimos; sentido próprio e figurado; pontuação; classes de palavras (substantivo, adjetivo, numeral, pronome, verbo, advérbio, preposição, conjunção) e o sentido das relações que estabelecem; concordância verbal e nominal; regência verbal e nominal; colocação pronominal; crase.

**Matemática:** números inteiros; racionais (frações e decimais); MMC; razão e proporção; porcentagem; regra de três simples; média aritmética simples; equação do 1º grau; sistema de equações do 1º grau; sistema métrico (tempo, comprimento, superfície, capacidade); tabelas e gráficos; geometria (forma, perímetro, área, volume, Pitágoras); raciocínio lógico; situações-problema.

**Conhecimentos Gerais:**
- História Geral: Primeira Guerra; nazifascismo e Segunda Guerra; Guerra Fria; globalização e neoliberalismo.
- História do Brasil: Revolução de 1930 e Era Vargas; Constituições republicanas; estrutura política e movimentos sociais no período militar; abertura política e redemocratização.
- Geografia Geral: nova ordem mundial, geopolítica e globalização; principais problemas ambientais.
- Geografia do Brasil: natureza (relevo, hidrografia, clima, vegetação); população (crescimento, distribuição, estrutura, movimentos); atividades econômicas (industrialização, urbanização, energia, agropecuária); impactos ambientais.
- Atualidades: fatos políticos, econômicos, sociais e culturais, nacionais e internacionais, dos 6 meses anteriores à publicação do edital (maio a novembro de 2026).

**Noções Básicas de Informática:** Windows 10 (pastas, arquivos, atalhos, área de trabalho, área de transferência); Word 2016; Excel 2016 (células, fórmulas, funções, gráficos, classificação de dados); PowerPoint 2016; correio eletrônico; internet (URL, links, busca); Google Workspace (Gmail, Agenda, Meet, Chat, Drive, Documentos, Planilhas, Apresentações, Formulários); Microsoft Teams.

**Noções de Administração Pública:**
- CF/88: Título II, Cap. I (art. 5º — direitos e deveres individuais e coletivos) e Cap. IV (direitos políticos); Título III, Cap. VII, Seção I (Administração Pública — disposições gerais) e Seção III (Militares dos Estados — art. 42); Título V, Cap. III (Segurança Pública — art. 144).
- Constituição do Estado de SP: Poder Executivo; Justiça Militar do Estado; Administração Pública (disposições gerais); Servidores Públicos Civis e Militares; Segurança Pública (disposições gerais e Polícia Militar — arts. 139 a 141).
- Lei 12.527/11 (Lei de Acesso à Informação) e Decreto estadual 68.155/23.

## Passo a passo: trocar ou adicionar uma prova

1. **Baixar** caderno + gabarito definitivo para uma pasta de rascunho (scratchpad), nunca dentro do repositório.
2. **Extrair** o texto (PyMuPDF num venv: `pip install pymupdf`; `page.get_text()`), identificar destaques em negrito (`page.get_text("dict")`, spans com "Bold" na fonte) e recortar figuras (`page.get_pixmap(dpi=200, clip=Rect(...))`).
3. **Conferir** que o caderno é a mesma versão do gabarito (ex.: “Versão 1” / “Prova Tipo 1”) resolvendo algumas questões.
4. **Criar** `src/data/provas/<id>.json` seguindo o formato acima (id = nome do arquivo). Substituir anuladas e Atualidades velhas conforme as regras.
5. **Registrar** em `src/data/provas/index.ts` (import + incluir na lista `PROVAS`; a ordem da lista é a ordem na tela inicial). Para remover uma prova, apague o import e o JSON (e as imagens em `public/img/<id>/`).
6. `npm run validar` → corrigir tudo até “✓ Tudo certo.”
7. `npm run build` → precisa passar.
8. Commit com mensagem clara. Informe ao usuário: provas usadas (ano e link), quantas inéditas e de qual matéria, e dúvidas de gabarito.

### Dicas de fontes
- Cadernos: `arquivos.qconcursos.com/prova/arquivo_prova/<n>/...pdf` (busque “vunesp <ano> pm sp soldado prova pdf”); PCI Concursos.
- Gabaritos definitivos oficiais: https://concursos.policiamilitar.sp.gov.br (página de cada edital). O certificado desse site vem sem a cadeia intermediária; baixe a intermediária indicada no campo “CA Issuers” do certificado e use `curl --cacert <bundle-do-sistema + intermediária>` (não desative a verificação TLS).
- Legislação: CE-SP e decretos em al.sp.gov.br/repositorio/legislacao; CF/88 no planalto.gov.br.

## Provas atuais

| Arquivo | Origem | Observações |
|---|---|---|
| `vunesp-2026.json` | VUNESP 20/09/2026, Aluno-Soldado PM (Ed. DP-3/321/26), versão 1; gabarito definitivo Comunicado DP-031/321/26 | 60 reais, nenhuma anulada; Atualidades de jun/2026 (dentro da janela) |
| `vunesp-2025.json` | VUNESP 30/11/2025, Soldado PM 2ª Classe (Ed. DP-2/321/25), versão/tipo 1; gabarito definitivo Comunicado DP 023/321/25 | 53 e 57 anuladas → inéditas (Google Drive; Decreto 68.155/23 art. 14). Atualidades 48–50 (fatos de 2025) → inéditas de jul–nov/2026 |
