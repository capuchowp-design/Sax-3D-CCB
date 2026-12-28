# Sax 3D CCB

Aplicativo de saxofone 3D com os **480 hinos**: saxofone grande na tela, cartão
com a **partitura já transposta** para o instrumento, letra rolando, chaves
acendendo por mão esquerda/direita (com nome nas chaves auxiliares), capa com o
título, cor de destaque trocável, enquadramento perto/inteiro e **gravação de
vídeo vertical** (salvar ou compartilhar).

## Saxofones e vozes

- Saxofones: **soprano** (reto, Si♭), **alto** (curvo, Mi♭), **tenor** (curvo,
  Si♭) e **barítono** (Mi♭, com a volta no topo, campana maior e chave de Lá
  grave).
- Vozes tocadas: **soprano, contralto, tenor e baixo**, extraídas das duas
  partes da partitura (SATB).
- Versos: **um verso só com coro** (padrão) ou **hino inteiro**, respeitando as
  casas 1, 2 / 3 sem pular nota.
- Transposição escrita: soprano +2, alto +9, tenor +14, barítono +21 semitons;
  armadura +2 quintas (Si♭) ou +3 quintas (Mi♭). A oitava de execução é
  escolhida por hino/voz/saxofone para a nota escrita caber na digitação
  (58–90; 57–90 no barítono) sem cortar nenhuma nota — confira em
  `node tools/auditoria.mjs` (480 × 4 × 4 combinações).
- Acompanhamento suave das outras vozes (ligável), andamento, transpor o tom,
  áudio próprio opcional (recolhido em "Áudio próprio"), enviar MXL/MusicXML
  próprio, baixar os 480 hinos para uso offline (PWA instalável) e **modo
  leve** para celular fraco (automático em aparelho fraco, com botão).
- **Som realista**: gravações reais de saxofone (tonejs-instruments/Karoryfer,
  CC-BY 3.0, crédito em `samples/saxophone/LICENCA.txt`), as mesmas do
  aplicativo antigo — 32 notas (Dó#3–Lá5) em mono MP3 64 kbps, ~1,6 MB,
  botão "Baixar sons do sax (offline)" e cache no service worker. Cada nota
  usa a gravação mais perto com pitch-shift, sustentação em loop com
  crossfade e caráter por saxofone (soprano mais brilhante, barítono mais
  escuro). Abaixo da gravação mais grave (o barítono soa até MIDI 36),
  entra mistura crescente de fundamental sintetizada com formantes, para o
  grave não ficar falhado como no aplicativo antigo. Sem os sons
  baixados/sem internet, cai para o sintetizado sem travar.
- **Regra de iniciante**: sax **tenor tocando a voz soprano é sempre uma
  oitava abaixo** (escrito = altura do hinário + 2), sem superagudos de
  palma; vale também com transposição manual do tom.

## Como publicar (GitHub Pages)

1. Criar o repositório `capuchowp-design/Sax-3D-CCB` e dar push deste conteúdo
   para a branch `main`.
2. Em **Settings → Pages**, publicar a partir da branch `main`, pasta raiz (`/`).
3. O site abre em `https://capuchowp-design.github.io/Sax-3D-CCB/`.

A cada versão nova publicada, **mude o `CACHE_NAME` em `sw.js`** (ex.:
`sax-3d-ccb-v1.0.1`), senão quem já instalou continua com a versão antiga em
cache.

## Pro (R$ 19,90, pagamento único — aprovado por W em 2026-12-28)

Igual ao DigitaHinos Sax antigo, implementado em `js/pro.js`:

- **Grátis no site/PWA:** hinos **1–50 completos**; nos demais, **prévia de
  15 segundos de música** (depois da capa, que não conta), em qualquer voz e
  qualquer saxofone, incluindo barítono e voz baixo. Buscar e selecionar
  qualquer hino é livre (🔒 nos hinos acima de 50); ao fim da prévia a
  reprodução pausa e abre o Pro. Gravar vídeo de um hino em prévia grava só
  a prévia.
- **Pro:** os **480 hinos completos**, qualquer voz/saxofone, gravação do
  vídeo completo e **PDF da partitura transposta** (`js/pdf.js`, gerado no
  navegador, sem biblioteca externa): A4 vetorial com a pauta da voz e do
  saxofone escolhidos, armadura transposta, **digitação desenhada embaixo de
  cada nota** (diagrama de chaves da mesma tabela que anima o 3D, com
  legenda na primeira página), nomes das notas e letra.
  Notação simples: uma voz por vez, sem ligaduras de frase.
- **Vídeo gravado com a duração certa:** ao terminar de gravar, o aplicativo
  escreve a duração real nos metadados do arquivo (MP4 e WebM), corrigindo o
  defeito do MediaRecorder que fazia galeria/TikTok lerem só poucos segundos.
- **Site/PWA:** Pix + código da tabela de licenças dos outros aplicativos,
  com app próprio **`sax-3d`** (o sax antigo usa `sax`; não misturar
  códigos). O código vale só no aparelho onde foi ativado e é restaurado ao
  reabrir. Os códigos `sax-3d` ainda precisam ser gerados na tabela.

## Android / Play Store (depois)

Pacote sugerido: **`br.com.digitahinos.sax3d`**. A página de privacidade já
está pronta em `privacidade.html`. O hook da compra já está pronto em
`js/pro.js` (`AndroidBridge.buyPro/restorePro/checkPro`, produto
**`pro_desbloqueio`**, como no sax antigo): na Play a compra é direta pela
Google Play, sem Pix (Pix + código só no site/PWA).
