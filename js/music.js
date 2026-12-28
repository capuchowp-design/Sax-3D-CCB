/* Sax 3D CCB — regras musicais puras (sem DOM): transposição, oitava e digitação.
   Compartilhado entre o aplicativo e tools/auditoria.mjs.
   Escrito = som real (concert) + transposição do saxofone. Nenhuma nota é
   cortada/clampada: a oitava de execução é escolhida por hino/voz/saxofone
   para a nota ESCRITA caber inteira na digitação existente. */
(function (G) {
  'use strict';
  const SAXES = {
    soprano:  { label: 'Soprano (reto, Si♭)',  trans: 2,  fifths: 2, minWritten: 58 },
    alto:     { label: 'Alto (curvo, Mi♭)',    trans: 9,  fifths: 3, minWritten: 58 },
    tenor:    { label: 'Tenor (curvo, Si♭)',   trans: 14, fifths: 2, minWritten: 58 },
    baritone: { label: 'Barítono (Mi♭)',       trans: 21, fifths: 3, minWritten: 57 }
  };
  const VOICES = { soprano: 'S', contralto: 'A', tenor: 'T', baixo: 'B' };
  const MAX_WRITTEN = 90; // Fá♯6 escrito (palma + F♯ agudo), topo da digitação do modelo

  /* Oitava de execução: múltiplo de 12 que mantém a faixa escrita dentro de
     [minWritten, 90]; entre as que cabem, a mais perto da altura original da
     voz (0 quando já cabe). Se nenhuma oitava couber inteira (acontece em 1
     das 7.680 combinações: Hino 413, baixo no sax alto), escolhe a que deixa
     menos notas fora e só essas notas extremas dobram de oitava (foldWritten),
     com registro — nunca corte/clamp mudando a altura soada em silêncio. */
  function chooseOctave(pitches, sax, transpose, voice) {
    const t = SAXES[sax].trans + (transpose || 0), min = SAXES[sax].minWritten;
    /* Regra de iniciante (W, 2026-12-28): sax tenor tocando a voz soprano é
       SEMPRE uma oitava abaixo — soando 12 semitons abaixo do soprano do
       hinário (nota escrita = altura do hinário + 2, sobre o tom transposto
       se houver). Sem isso o tenor leria a melodia com superagudos de palma
       (escrito até 90), difíceis para iniciantes, foco dos aplicativos dela. */
    if (sax === 'tenor' && voice === 'soprano') {
      const out = pitches.filter(p => p + t - 12 < min || p + t - 12 > MAX_WRITTEN).length;
      return { shift: -12, out, beginnerRule: true };
    }
    let best = null;
    for (let s = -36; s <= 36; s += 12) {
      const out = pitches.filter(p => p + t + s < min || p + t + s > MAX_WRITTEN).length;
      if (!best || out < best.out || (out === best.out && Math.abs(s) < Math.abs(best.shift)))
        best = { shift: s, out };
    }
    return best;
  }
  function foldWritten(w, sax) {
    const min = SAXES[sax].minWritten;
    let f = w;
    while (f < min) f += 12;
    while (f > MAX_WRITTEN) f -= 12;
    return f;
  }

  /* Armadura da parte escrita: Si♭ soma 2 quintas, Mi♭ soma 3; transpor o tom
     soma as quintas do intervalo; normaliza para -6..6 (enarmonia). */
  const FIFTHS_BY_SEMITONE = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5];
  function writtenFifths(concertFifths, sax, transpose) {
    let f = concertFifths + SAXES[sax].fifths + FIFTHS_BY_SEMITONE[((transpose || 0) % 12 + 12) % 12];
    while (f > 6) f -= 12;
    while (f < -6) f += 12;
    return f;
  }

  /* Nota escrita (MIDI) -> chaves apertadas. 57 (Lá3 escrito) só existe no
     barítono (chave de Lá grave); nos demais a digitação começa em 58 (Si♭3). */
  function fingering(w, sax) {
    const L = ['L1', 'L2', 'L3'], R = ['R1', 'R2', 'R3'];
    const low = {
      57: [...L, ...R, 'C', 'Bb', 'lowA'], 58: [...L, ...R, 'C', 'Bb'],
      59: [...L, ...R, 'C', 'B'], 60: [...L, ...R, 'C'], 61: [...L, ...R, 'C', 'Cs'],
      62: [...L, ...R], 63: [...L, ...R, 'Eb'], 64: [...L, 'R1', 'R2'],
      65: [...L, 'R1'], 66: [...L, 'R2'], 67: L, 68: [...L, 'Gs'],
      69: ['L1', 'L2'], 70: ['L1', 'Bis'], 71: ['L1'], 72: ['L2'], 73: []
    };
    const hi = { 86: ['pD'], 87: ['pD', 'pEb'], 88: ['pD', 'pEb', 'sE'], 89: ['pD', 'pEb', 'pF', 'sE'], 90: ['pD', 'pEb', 'pF', 'sE', 'hF'] };
    if (w === 57 && sax !== 'baritone') return [];
    if (w <= 73) return low[w] || [];
    if (w <= 85) return ['oct', ...(low[w - 12] || [])];
    return ['oct', ...(hi[w] || [])];
  }

  G.SaxMusic = { SAXES, VOICES, MAX_WRITTEN, chooseOctave, foldWritten, writtenFifths, fingering };
})(typeof window !== 'undefined' ? window : globalThis);
