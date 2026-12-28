/* Sax 3D CCB — PDF da partitura transposta (recurso Pro), gerado no próprio
   navegador, sem biblioteca externa: PDF vetorial A4 com a pauta da voz e do
   saxofone escolhidos, armadura transposta, DIGITAÇÃO desenhada sob cada
   nota (mesma tabela fingering() de js/music.js que anima o 3D), nomes das
   notas e letra. Limites honestos: notação simples (sem ligaduras de frase,
   hastes sem feixe entre colcheias), uma voz por vez. */
(function () {
  'use strict';
  const PT = ['Dó', 'Dó#', 'Ré', 'Mib', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Sib', 'Si'];
  const STEPS = [0, 0, 1, 2, 2, 3, 3, 4, 4, 5, 6, 6], STEPS_F = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
  const SAXNAME = { soprano: 'sax soprano (Sib)', alto: 'sax alto (Mib)', tenor: 'sax tenor (Sib)', baritone: 'sax barítono (Mib)' };

  /* texto para WinAnsi (Helvetica): acentos do português ficam, símbolos
     musicais viram # / b, travessões viram hífen */
  function win(s) {
    return String(s || '')
      .replace(/♯/g, '#').replace(/♭/g, 'b').replace(/♮/g, '')
      .replace(/[—–]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
      .replace(/…/g, '...').replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
  }
  const esc = s => win(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  /* largura aproximada da Helvetica (unidades/1000) para centralizar */
  function textW(s, size, bold) {
    let w = 0;
    for (const ch of win(s)) {
      if ('ilj.,:;!|\' '.includes(ch)) w += 278;
      else if ('mwMW'.includes(ch)) w += 889;
      else if (ch >= 'A' && ch <= 'Z') w += 667;
      else if (ch >= '0' && ch <= '9') w += 556;
      else w += 500;
    }
    return w * size / 1000 * (bold ? 1.04 : 1);
  }

  function generate(song, meta) {
    const PW = 595, PH = 842, MX = 42, CW = PW - MX * 2;
    const flat = song.fifths < 0, sig = Math.abs(song.fifths);
    const altered = (flat ? [6, 2, 5, 1, 4, 0, 3] : [3, 0, 4, 1, 5, 2, 6]).slice(0, sig);
    const noteName = w => {
      let n = PT[w % 12];
      if (flat) n = ({ 'Dó#': 'Réb', 'Fá#': 'Solb', 'Sol#': 'Láb' })[n] || n;
      return n;
    };
    /* compassos: fronteiras em tempos (beats) vindas do arranjo */
    const barBeats = song.barBeats && song.barBeats.length > 1
      ? song.barBeats : [0, Math.max(4, ...song.notes.map(n => (n.q || 0) + n.beats))];
    const measures = [];
    for (let i = 0; i < barBeats.length - 1; i++) {
      const from = barBeats[i], to = barBeats[i + 1];
      if (to - from < 0.01) continue;
      measures.push({ from, beats: to - from, notes: song.notes.filter(n => (n.q || 0) >= from - 1e-6 && (n.q || 0) < to - 1e-6) });
    }
    if (!measures.length) measures.push({ from: 0, beats: 4, notes: song.notes });

    /* sistemas: agrupa compassos por largura proporcional aos tempos */
    const HEAD = 34 + sig * 8;                     // clave + armadura
    const systems = []; let cur = [], curW = 0;
    for (const m of measures) {
      const w = Math.max(56, m.beats * 26, m.notes.length * 27);   // espaço p/ o diagrama
      if (cur.length && HEAD + curW + w > CW) { systems.push(cur); cur = []; curW = 0; }
      cur.push({ ...m, w }); curW += w;
    }
    if (cur.length) systems.push(cur);

    const GAP = 7, STAFF = GAP * 4, SYS_H = 142;    // pauta + digitação + nome + letra
    const pages = [[]]; let y = PH - 208;           // pág. 1: título + legenda da digitação
    const newPage = () => { pages.push([]); y = PH - 64; };

    const line = (c, x1, y1, x2, y2, w) => c.push(`${w || 0.7} w ${x1.toFixed(1)} ${y1.toFixed(1)} m ${x2.toFixed(1)} ${y2.toFixed(1)} l S`);
    const text = (c, s, x, yy, size, bold, align) => {
      const w = textW(s, size, bold);
      const tx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      c.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf 0 0 0 rg ${tx.toFixed(1)} ${yy.toFixed(1)} Td (${esc(s)}) Tj ET`);
    };
    function clef(c, x, bottom) {
      /* clave de Sol estilizada (curvas), ancorada na 2ª linha */
      const s = GAP / 8, X = v => (x + v * s).toFixed(1), Y = v => (bottom + GAP + v * s).toFixed(1);
      c.push('1.3 w 0 0 0 RG',
        `${X(1)} ${Y(-14)} m ${X(-8)} ${Y(-14)} ${X(-12)} ${Y(-6)} ${X(-10)} ${Y(1)} c ` +
        `${X(-8)} ${Y(9)} ${X(8)} ${Y(10)} ${X(11)} ${Y(1)} c ${X(13)} ${Y(-8)} ${X(0)} ${Y(-11)} ${X(-4)} ${Y(-5)} c ` +
        `${X(-7)} ${Y(1)} ${X(-2)} ${Y(5)} ${X(3)} ${Y(4)} c S`,
        `${X(1)} ${Y(-14)} m ${X(13)} ${Y(-14)} ${X(20)} ${Y(-1)} ${X(9)} ${Y(8)} c ` +
        `${X(-4)} ${Y(18)} ${X(-6)} ${Y(24)} ${X(2)} ${Y(30)} c ${X(8)} ${Y(36)} ${X(-6)} ${Y(36)} ${X(-3)} ${Y(24)} c ` +
        `${X(7)} ${Y(-24)} l ${X(9)} ${Y(-34)} ${X(-8)} ${Y(-34)} ${X(-8)} ${Y(-27)} c S`);
    }
    function noteHead(c, x, yy, hollow) {
      const rx = 4.6, ry = 3.4, k = 0.5523;
      c.push(`${(x - rx).toFixed(1)} ${yy.toFixed(1)} m ` +
        `${(x - rx).toFixed(1)} ${(yy + ry * k).toFixed(1)} ${(x - rx * k).toFixed(1)} ${(yy + ry).toFixed(1)} ${x.toFixed(1)} ${(yy + ry).toFixed(1)} c ` +
        `${(x + rx * k).toFixed(1)} ${(yy + ry).toFixed(1)} ${(x + rx).toFixed(1)} ${(yy + ry * k).toFixed(1)} ${(x + rx).toFixed(1)} ${yy.toFixed(1)} c ` +
        `${(x + rx).toFixed(1)} ${(yy - ry * k).toFixed(1)} ${(x + rx * k).toFixed(1)} ${(yy - ry).toFixed(1)} ${x.toFixed(1)} ${(yy - ry).toFixed(1)} c ` +
        `${(x - rx * k).toFixed(1)} ${(yy - ry).toFixed(1)} ${(x - rx).toFixed(1)} ${(yy - ry * k).toFixed(1)} ${(x - rx).toFixed(1)} ${yy.toFixed(1)} c ` +
        (hollow ? '1.1 w S' : 'f'));
    }

    /* Diagrama de digitação sob cada nota: o MESMO desenho do aplicativo
       antigo de sax de W (posições relativas ao corpo, [dx, y, rx, ry,
       rotação]), em preto e branco: corpo atrás em cinza bem claro com
       traço, chave apertada preta preenchida, solta branca com traço.
       As chaves apertadas vêm de SaxMusic.fingering() — a mesma tabela do
       3D — mapeadas para as posições antigas (oct=oitava, L1/L2/L3 e
       R1/R2/R3 principais, palma, mindinhos, laterais). As laterais k2/k3/k4
       do desenho antigo são desenhadas vazias, como no original. O Lá grave
       (lowA, só barítono, não existia no antigo) entra no mesmo estilo junto
       às graves do mindinho esquerdo. */
    const KEYS = [
      // [id, dx, y, rx, ry, rotação, rótulo da legenda, lado do rótulo]
      ['oct', -52, 295, 15, 34, 0.15, 'oitava', 'left'],
      ['pEb', 44, 318, 10, 26, -0.35, '', ''],
      ['L1', 0, 335, 26, 22, 0, '', ''],
      ['pD', 58, 345, 10, 26, -0.35, 'palma', 'right'],
      ['pF', 48, 368, 10, 26, -0.35, '', ''],
      ['Bis', 0, 370, 10, 8, 0, '', ''],
      ['L2', 0, 402, 26, 22, 0, '', ''],
      ['Gs', 40, 428, 19, 7, -0.1, 'Sol# e graves', 'right'],
      ['Cs', 62, 445, 19, 7, 0, '', ''],
      ['B', 32, 451, 19, 7, 0, '', ''],
      ['L3', 0, 452, 26, 22, 0, '', ''],
      ['Bb', 40, 468, 19, 7, 0, '', ''],
      ['lowA', 52, 486, 19, 7, 0, 'Lá grave', 'right'],
      ['sE', -40, 525, 13, 22, 0.1, 'laterais', 'left'],
      [null, -40, 568, 12, 20, 0, '', ''],          // k2 do antigo (vazia)
      [null, -41, 610, 12, 20, 0, '', ''],          // k3 do antigo (vazia)
      ['R1', 0, 615, 25, 21, 0, '', ''],
      [null, -32, 658, 8, 16, 0.1, '', ''],         // k4 do antigo (vazia)
      ['R2', 0, 674, 25, 21, 0, '', ''],
      ['hF', -36, 704, 8, 14, 0.3, 'Fá# agudo', 'left'],
      ['R3', 0, 735, 25, 21, 0, '', ''],
      ['Eb', -18, 772, 25, 10, 0, 'Mib/Dó graves', 'right'],
      ['C', -18, 793, 25, 10, 0, '', '']
    ];
    const DIAG_H = 63;                            // altura do mini-diagrama
    const DIAG_Y0 = 261;                          // topo do desenho antigo
    function ellipse(c, x, yy, rx, ry, rot, filled, w) {
      const k = 0.5523, cos = Math.cos(rot), sin = Math.sin(rot);
      const P = (a, b) => [(x + a * cos - b * sin).toFixed(1), (yy + a * sin + b * cos).toFixed(1)].join(' ');
      c.push(`${w.toFixed(2)} w ${P(-rx, 0)} m ` +
        `${P(-rx, ry * k)} ${P(-rx * k, ry)} ${P(0, ry)} c ` +
        `${P(rx * k, ry)} ${P(rx, ry * k)} ${P(rx, 0)} c ` +
        `${P(rx, -ry * k)} ${P(rx * k, -ry)} ${P(0, -ry)} c ` +
        `${P(-rx * k, -ry)} ${P(-rx, -ry * k)} ${P(-rx, 0)} c ` +
        (filled ? '0 0 0 rg B' : '1 1 1 rg B'));
    }
    function fingeringDiagram(c, px, top, pressed, sax, scale, labels) {
      const set = new Set(pressed), S = 0.115 * scale, w = Math.max(0.55, 5 * S);
      const X = dx => px + dx * S, Y = y => top - (y - DIAG_Y0) * S;
      /* corpo do sax atrás: retângulo arredondado cinza bem claro com traço */
      const bx1 = X(-34), bx2 = X(34), by1 = Y(812), by2 = Y(275), r = 20 * S, k = 0.5523 * r;
      c.push('0 0 0 RG 0.93 0.93 0.93 rg ' + w.toFixed(2) + ' w ' +
        `${(bx1 + r).toFixed(1)} ${by1.toFixed(1)} m ${(bx2 - r).toFixed(1)} ${by1.toFixed(1)} l ` +
        `${(bx2 - r + k).toFixed(1)} ${by1.toFixed(1)} ${bx2.toFixed(1)} ${(by1 + r - k).toFixed(1)} ${bx2.toFixed(1)} ${(by1 + r).toFixed(1)} c ` +
        `${bx2.toFixed(1)} ${(by2 - r).toFixed(1)} l ` +
        `${bx2.toFixed(1)} ${(by2 - r + k).toFixed(1)} ${(bx2 - r + k).toFixed(1)} ${by2.toFixed(1)} ${(bx2 - r).toFixed(1)} ${by2.toFixed(1)} c ` +
        `${(bx1 + r).toFixed(1)} ${by2.toFixed(1)} l ` +
        `${(bx1 + r - k).toFixed(1)} ${by2.toFixed(1)} ${bx1.toFixed(1)} ${(by2 - r + k).toFixed(1)} ${bx1.toFixed(1)} ${(by2 - r).toFixed(1)} c ` +
        `${bx1.toFixed(1)} ${(by1 + r).toFixed(1)} l ` +
        `${bx1.toFixed(1)} ${(by1 + r - k).toFixed(1)} ${(bx1 + r - k).toFixed(1)} ${by1.toFixed(1)} ${(bx1 + r).toFixed(1)} ${by1.toFixed(1)} c B`);
      c.push('0 0 0 RG');
      for (const [id, dx, y, rx, ry, rot, label, side] of KEYS) {
        if (id === 'lowA' && sax !== 'baritone') continue;
        const x = X(dx), yy = Y(y);
        /* rotação do desenho antigo (y para baixo) inverte no PDF (y p/ cima) */
        ellipse(c, x, yy, rx * S, ry * S, -rot, !!id && set.has(id), w);
        if (labels && label) {
          const left = side === 'left';
          text(c, label, x + (left ? -(rx * S + 4) : rx * S + 8), yy - 2.2, 7, false, left ? 'right' : 'left');
        }
      }
    }

    for (const sys of systems) {
      if (y - SYS_H < 56) newPage();
      const c = pages[pages.length - 1];
      const bottom = y - STAFF - 18;               // linha de baixo (Mi4)
      const stepY = st => bottom + (st - 30) * GAP / 2;
      const scale = (CW - HEAD) / Math.max(1, sys.reduce((s, m) => s + m.w, 0));
      c.push('0 0 0 RG 0 0 0 rg');
      for (let l = 0; l < 5; l++) line(c, MX, bottom + l * GAP, MX + CW, bottom + l * GAP, 0.6);
      line(c, MX, bottom, MX, bottom + STAFF, 1.1);
      clef(c, MX + 13, bottom);
      const order = flat ? [34, 37, 33, 36, 32, 35, 31] : [38, 35, 39, 36, 33, 37, 34];
      for (let s = 0; s < sig; s++)
        text(c, flat ? 'b' : '#', MX + 27 + s * 8, stepY(order[s]) - 3.5, 11, false, 'center');
      let x = MX + HEAD;
      for (const m of sys) {
        const mw = m.w * scale, x0 = x + 9, x1 = x + mw - 5;
        let prevPx = -Infinity;
        for (const n of m.notes) {
          const frac = m.beats ? ((n.q || 0) - m.from) / m.beats : 0;
          const px = Math.max(x0 + frac * Math.max(8, x1 - x0), prevPx + 18.5);
          prevPx = px;
          const table = flat ? STEPS_F : STEPS, letter = table[n.w % 12];
          const step = Math.floor(n.w / 12 - 1) * 7 + letter, py = stepY(step);
          for (let st = 28; st >= step; st -= 2) line(c, px - 7, stepY(st), px + 7, stepY(st), 0.7);
          for (let st = 40; st <= step; st += 2) line(c, px - 7, stepY(st), px + 7, stepY(st), 0.7);
          const natural = [0, 2, 4, 5, 7, 9, 11][letter];
          const alt = ((n.w % 12) - natural + 18) % 12 - 6;
          const keyAlt = altered.includes(letter) ? (flat ? -1 : 1) : 0;
          if (alt !== keyAlt) text(c, alt > 0 ? '#' : alt < 0 ? 'b' : 'n', px - 10, py - 3.5, 10, false, 'center');
          noteHead(c, px, py, n.beats >= 1.9);
          const up = step < 34, sx = up ? px + 4.3 : px - 4.3, ey = py + (up ? 24 : -24);
          line(c, sx, py, sx, ey, 0.9);
          const flags = n.beats < 0.3 ? 2 : n.beats < 0.8 ? 1 : 0;
          for (let f = 0; f < flags; f++) {
            const fy = ey + (up ? -f * 6 : f * 6);
            c.push(`0.9 w ${sx.toFixed(1)} ${fy.toFixed(1)} m ${(sx + 7).toFixed(1)} ${(fy + (up ? -3 : 3)).toFixed(1)} ${(sx + 6).toFixed(1)} ${(fy + (up ? -10 : 10)).toFixed(1)} ${(sx + 1).toFixed(1)} ${(fy + (up ? -13 : 13)).toFixed(1)} c S`);
          }
          if ([0.75, 1.5, 3].some(d => Math.abs(n.beats - d) < 0.05))
            c.push(`${(px + 8.5).toFixed(1)} ${(py + 2).toFixed(1)} m ${(px + 10.2).toFixed(1)} ${(py + 2).toFixed(1)} l 1.7 w S`);
          /* digitação da nota (mesma tabela do 3D), nome e letra embaixo */
          const pressed = window.SaxMusic ? SaxMusic.fingering(n.w, song.sax) : [];
          fingeringDiagram(c, px, bottom - 11, pressed, song.sax, 1, false);
          text(c, noteName(n.w), px, bottom - 11 - DIAG_H - 9, 7.5, true, 'center');
          if (n.lyr) text(c, n.lyr.replace(/-$/, '-'), px, bottom - 11 - DIAG_H - 20, 7, false, 'center');
        }
        x += mw;
        line(c, x, bottom, x, bottom + STAFF, 0.8);
      }
      y -= SYS_H;
    }
    /* cabeçalho da 1ª página + rodapés */
    const head = [];
    text(head, meta.title || 'Sem título', PW / 2, PH - 52, 19, true, 'center');
    const sub = [meta.credit, 'Partitura transposta para ' + (SAXNAME[song.sax] || song.sax) + ' - voz ' + song.voice]
      .filter(Boolean).join('  ·  ');
    text(head, sub, PW / 2, PH - 70, 10.5, false, 'center');
    /* legenda da digitação (mesmo diagrama, grande, em preto e branco) */
    fingeringDiagram(head, MX + 52, PH - 88, ['L1', 'L2', 'L3', 'R1', 'R2', 'R3'], song.sax, 1.55, true);
    const lx = MX + 140;
    text(head, 'Digitação embaixo de cada nota:', lx, PH - 100, 10, true, 'left');
    text(head, 'preta = chave apertada; branca = solta.', lx, PH - 114, 9.5, false, 'left');
    text(head, 'Mão esquerda na parte de cima (oitava, palma', lx, PH - 128, 9.5, false, 'left');
    text(head, 'e as 3 chaves principais); mão direita na parte', lx, PH - 142, 9.5, false, 'left');
    text(head, 'de baixo (laterais e as 3 chaves principais).', lx, PH - 156, 9.5, false, 'left');
    text(head, 'Ao lado do corpo: Sol# e as graves do mindinho', lx, PH - 170, 9.5, false, 'left');
    text(head, song.sax === 'baritone'
      ? 'esquerdo (com o Lá grave); embaixo, Mib e Dó graves.'
      : 'esquerdo; embaixo, Mib e Dó graves do direito.', lx, PH - 184, 9.5, false, 'left');
    pages[0] = head.concat(pages[0]);
    pages.forEach((c, i) => {
      text(c, 'Sax 3D CCB', MX, 34, 8.5, false, 'left');
      text(c, 'página ' + (i + 1) + ' de ' + pages.length, PW - MX, 34, 8.5, false, 'right');
    });

    /* monta o PDF (objetos + xref com deslocamentos em bytes latin1) */
    const objs = [];
    const addObj = body => { objs.push(body); return objs.length; };
    const font1 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const font2 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const pageIds = [];
    for (const c of pages) {
      const stream = c.join('\n');
      const contentId = addObj('<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream');
      pageIds.push(addObj('<< /Type /Page /Parent PAGES /MediaBox [0 0 ' + PW + ' ' + PH + '] ' +
        '/Resources << /Font << /F1 ' + font1 + ' 0 R /F2 ' + font2 + ' 0 R >> >> /Contents ' + contentId + ' 0 R >>'));
    }
    const pagesId = addObj('<< /Type /Pages /Kids [' + pageIds.map(id => id + ' 0 R').join(' ') + '] /Count ' + pageIds.length + ' >>');
    const catalogId = addObj('<< /Type /Catalog /Pages ' + pagesId + ' 0 R >>');
    for (const id of pageIds) objs[id - 1] = objs[id - 1].replace('PAGES', pagesId + ' 0 R');

    let pdf = '%PDF-1.4\n';
    const offsets = [];
    objs.forEach((body, i) => {
      offsets.push(pdf.length);
      pdf += (i + 1) + ' 0 obj\n' + body + '\nendobj\n';
    });
    const xref = pdf.length;
    pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    for (const off of offsets) pdf += String(off).padStart(10, '0') + ' 00000 n \n';
    pdf += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root ' + catalogId + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    const bytes = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xFF;
    return new Blob([bytes], { type: 'application/pdf' });
  }

  window.SaxPdf = { generate };
})();
