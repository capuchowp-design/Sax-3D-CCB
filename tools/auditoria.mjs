/* Auditoria musical do Sax 3D CCB: 480 hinos × 4 vozes × 4 saxofones.
   Confere, para cada combinação, a faixa ESCRITA resultante, a oitava
   escolhida, a digitação de cada nota escrita e a coerência som/escrito
   (som = escrito − transposição; nenhuma nota cortada/clampada).
   Uso: node tools/auditoria.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.window = globalThis;
for (const f of ['js/xml.js', 'js/mxl.js', 'js/music.js'])
  eval(fs.readFileSync(path.join(root, f), 'utf8'));

const { SAXES, VOICES, chooseOctave, foldWritten, writtenFifths, fingering } = globalThis.SaxMusic;
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'hinos/index.json'), 'utf8'));
const stats = {};   // sax|voz -> {combos, oct:{}, lo, hi, fora, semDigitacao}
// gravações reais de saxofone disponíveis (samples/saxophone/index.json)
const SAMPLE_MIDIS = JSON.parse(fs.readFileSync(path.join(root, 'samples/saxophone/index.json'), 'utf8')).notas.map(n => n.midi);
const nearestStretch = m => Math.min(...SAMPLE_MIDIS.map(x => Math.abs(m - x)));
let concertLo = 999, concertHi = 0, stretchMax = 0, notasStretch6 = 0;
const palma = {};   // combinações com escrito acima de 84 (teclas de palma)
let combos = 0, ajustadas = 0, fora = 0, semDigitacao = 0, notas = 0, dobradas = 0, combosDobradas = 0;
const exemplosFora = [];

for (const h of catalog) {
  const buf = fs.readFileSync(path.join(root, 'hinos', h.file));
  const sc = DH.mxl.parseScore(DH.xml.loadMusicXML(
    buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
  const lines = DH.mxl.extractVoices(sc);
  for (const [voice, key] of Object.entries(VOICES)) {
    const ps = lines[key].map(n => n.p);
    if (!ps.length) { exemplosFora.push(`hino ${h.n}: voz ${voice} vazia`); continue; }
    const lo = Math.min(...ps), hi = Math.max(...ps);
    for (const sax of Object.keys(SAXES)) {
      combos++;
      const sel = chooseOctave(ps, sax, 0, voice), oct = sel.shift;
      const k = sax + '|' + voice;
      const st = stats[k] = stats[k] || { combos: 0, oct: {}, wlo: 999, whi: 0, fora: 0, semDig: 0 };
      st.combos++;
      if (sel.out) { combosDobradas++; dobradas += sel.out;
        exemplosFora.push(`hino ${h.n} ${voice}/${sax}: ${sel.out} nota(s) extrema(s) dobram de oitava`); }
      st.oct[oct] = (st.oct[oct] || 0) + 1;
      if (oct !== 0) ajustadas++;
      const ws = ps.map(p => foldWritten(p + SAXES[sax].trans + oct, sax));
      const wlo = Math.min(...ws), whi = Math.max(...ws);
      st.wlo = Math.min(st.wlo, wlo); st.whi = Math.max(st.whi, whi);
      if (whi > 84) palma[k] = (palma[k] || 0) + 1;
      for (const p of ps) { const m = foldWritten(p + SAXES[sax].trans + oct, sax) - SAXES[sax].trans;
        concertLo = Math.min(concertLo, m); concertHi = Math.max(concertHi, m);
        const st6 = nearestStretch(m); stretchMax = Math.max(stretchMax, st6);
        if (st6 > 6) notasStretch6++; }
      if (wlo < SAXES[sax].minWritten || whi > 90) { st.fora++; fora++; exemplosFora.push(`hino ${h.n} ${voice}/${sax}: escrito ${wlo}–${whi}`); }
      // cada nota: digitação existente (73 = só oitava/sol, sem chave principal é válido)
      for (const p of ps) {
        notas++;
        const w = foldWritten(p + SAXES[sax].trans + oct, sax);
        if (w !== 73 && !fingering(w, sax).length) { st.semDig++; semDigitacao++; }
        if ((w - SAXES[sax].trans - p - oct) % 12 !== 0) throw new Error('som/escrito incoerente');
      }
      const f = writtenFifths(sc.fifths, sax, 0);
      if (f < -6 || f > 6) throw new Error('armadura fora de -6..6: ' + f);
    }
  }
}

console.log('Combinações auditadas:', combos, '(480 hinos × 4 vozes × 4 saxofones)');
console.log('Notas conferidas:', notas);
console.log('Combinações com ajuste de oitava:', ajustadas);
console.log('Fora da faixa após a dobra:', fora, '| notas sem digitação:', semDigitacao);
console.log('Combinações com nota extrema dobrada de oitava:', combosDobradas, '| notas dobradas:', dobradas);
console.log('\nsax        voz        escrito   oitavas (semitons: hinos)');
for (const sax of Object.keys(SAXES))
  for (const voice of Object.keys(VOICES)) {
    const st = stats[sax + '|' + voice];
    console.log(sax.padEnd(11), voice.padEnd(11),
      (st.wlo + '–' + st.whi).padEnd(10),
      Object.entries(st.oct).sort((a, b) => a[0] - b[0]).map(([o, c]) => `${o > 0 ? '+' : ''}${o}:${c}`).join(' '));
  }
console.log('\nFaixa soada (concert) de todas as combinações:', concertLo + '–' + concertHi,
  '| gravações:', Math.min(...SAMPLE_MIDIS) + '–' + Math.max(...SAMPLE_MIDIS));
console.log('Maior pitch-shift a partir da gravação mais perto:', stretchMax, 'semitons',
  '| notas acima de 6 semitons:', notasStretch6);
console.log('\nCombinações que ainda passam de escrito 84 (palma), hinos por combinação:');
for (const [k, c] of Object.entries(palma).sort((a, b) => b[1] - a[1])) console.log(' -', k, c);
if (exemplosFora.length) { console.log('\nCasos especiais:'); exemplosFora.slice(0, 20).forEach(x => console.log(' -', x)); }
process.exit(fora || semDigitacao ? 1 : 0);
