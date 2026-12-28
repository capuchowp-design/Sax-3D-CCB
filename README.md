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

## Como publicar (GitHub Pages)

1. Criar o repositório `capuchowp-design/Sax-3D-CCB` e dar push deste conteúdo
   para a branch `main`.
2. Em **Settings → Pages**, publicar a partir da branch `main`, pasta raiz (`/`).
3. O site abre em `https://capuchowp-design.github.io/Sax-3D-CCB/`.

A cada versão nova publicada, **mude o `CACHE_NAME` em `sw.js`** (ex.:
`sax-3d-ccb-v1.0.1`), senão quem já instalou continua com a versão antiga em
cache.

## Pro (preparado, ainda não aplicado)

Nesta etapa nada está travado. A estrutura está isolada em `js/pro.js`, com a
proposta espelhando o DigitaHinos Sax antigo (R$ 19,90; grátis 1–50 no
site/PWA e prévia de 15s nos demais; Pro com os 480 completos e PDFs), usando
na tabela de licenças o app próprio **`sax-3d`** para não misturar com os
códigos do sax antigo (`sax`). A divisão final é decisão da W.

## Android / Play Store (depois)

Pacote sugerido: **`br.com.digitahinos.sax3d`**. A página de privacidade já
está pronta em `privacidade.html`. Na Play, a compra do Pro é direta pela
Google Play, sem Pix (Pix + código só no site/PWA).
