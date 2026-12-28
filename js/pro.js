/* Sax 3D CCB — Pro (R$ 19,90, pagamento único), aprovado por W em 2026-12-28,
   igual ao DigitaHinos Sax antigo.
   Grátis no site/PWA: hinos 1–50 completos; nos demais, prévia de 15 segundos
   de música (depois da capa), em qualquer voz e qualquer saxofone.
   Pro: os 480 hinos completos, qualquer voz/saxofone, e o PDF da partitura
   transposta (voz e saxofone escolhidos, com nomes das notas e letra).
   PWA: Pix + código da tabela de licenças dos outros aplicativos, com app
   próprio 'sax-3d' (o sax antigo usa 'sax' — não misturar códigos).
   Android/Play: compra direta pela Google Play (sem Pix), produto
   pro_desbloqueio, via AndroidBridge.buyPro/restorePro/checkPro. */
(function () {
  'use strict';
  const CFG = {
    app: 'sax-3d',
    scriptUrl: 'https://script.google.com/macros/s/AKfycbwx_CEnVMpRdDSI1mkXNNoLwQLf0X_0gCHZRuWYfosaGGJUz3bxhFyc-zOviWb64sVH/exec',
    pixKey: 'meuidwp@duck.com', pixName: 'WESLEY PHILIP A CAPUCHO', pixCity: 'SAO SEBASTIAO',
    price: 19.90, whatsapp: '5512974087661',
    freeHymns: 50, previewSec: 15, productId: 'pro_desbloqueio'
  };
  const $ = s => document.querySelector(s);
  const PRO = { ok: false, code: '', dev: '', reason: null };
  const listeners = [];
  const native = () => !!(window.AndroidBridge && AndroidBridge.buyPro);
  const isNativeApp = () => native() || !!window.AndroidApp || location.hostname === 'app.local';

  function save() { try { if (PRO.ok) localStorage.setItem('sax3dPro', JSON.stringify({ code: PRO.code, dev: PRO.dev, last: Date.now() })); else localStorage.removeItem('sax3dPro'); } catch (e) { } }
  function load() { try { const s = JSON.parse(localStorage.getItem('sax3dPro') || 'null'); if (s && s.code) { PRO.ok = true; PRO.code = s.code; PRO.dev = s.dev || ''; } } catch (e) { } }
  async function device() {
    let st = ''; try { st = localStorage.getItem('sax3dProDev') || ''; } catch (e) { }
    if (!st) {
      const fp = [navigator.platform, screen.width + 'x' + screen.height, Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.language, navigator.hardwareConcurrency].join('|');
      let h = '';
      try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(fp)); h = [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''); }
      catch (e) { h = Math.random().toString(16).slice(2); }
      st = 'w-' + h; try { localStorage.setItem('sax3dProDev', st); } catch (e) { }
    }
    return st;
  }
  async function call(body) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
    try {
      const r = await fetch(CFG.scriptUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ app: CFG.app }, body)), signal: ctl.signal, redirect: 'follow' });
      return await r.json();
    } finally { clearTimeout(to); }
  }
  const MSG = { invalido: 'Código não encontrado. Confira se digitou certo.', bloqueado: 'Este código foi bloqueado. Fale com o suporte.', outro_dispositivo: 'Este código já foi usado em outro aparelho.', servidor: 'Erro no servidor. Tente de novo.' };
  function crc16(s) { let c = 0xFFFF; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
  function pixPayload() {
    const clean = (t, n) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ]/g, '').toUpperCase().slice(0, n);
    const f = (id, v) => id + String(v.length).padStart(2, '0') + v;
    const mai = f('00', 'br.gov.bcb.pix') + f('01', CFG.pixKey);
    const p = f('00', '01') + f('26', mai) + f('52', '0000') + f('53', '986') + f('54', CFG.price.toFixed(2)) + f('58', 'BR') + f('59', clean(CFG.pixName, 25)) + f('60', clean(CFG.pixCity, 15)) + f('62', f('05', '***')) + '6304';
    return p + crc16(p);
  }
  function copy(txt, msg) { const done = () => { const m = $('#proMsg'); if (m) m.textContent = msg; }; if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done); else done(); }
  const priceTxt = () => 'R$ ' + CFG.price.toFixed(2).replace('.', ',');

  /* Hino da biblioteca acima do limite grátis = só prévia (sem Pro).
     Partitura enviada pela própria pessoa (sem número) toca completa. */
  const isPreviewHymn = n => !PRO.ok && typeof n === 'number' && n > CFG.freeHymns;

  function refresh() {
    const b = $('#proBtn'); if (b) b.textContent = PRO.ok ? '⭐ Pro ativo' : '⭐ Pro';
    const pdf = $('#pdfBtn'); if (pdf) pdf.textContent = PRO.ok ? 'PDF da partitura' : 'PDF da partitura 🔒';
  }
  function unlock(code) {
    PRO.ok = true; PRO.code = code || PRO.code; save(); refresh();
    const m = $('#proMsg'); if (m) m.textContent = 'Pro ativado! Obrigado pelo apoio ✓';
    listeners.forEach(fn => { try { fn() } catch (e) { } });
    setTimeout(() => { const md = $('#proModal'); if (md) md.classList.remove('show'); }, 900);
  }
  const WHAT = '<p class="footnote"><b>Grátis:</b> hinos <b>1 a 50 completos</b> e <b>prévia de 15 segundos</b> nos demais, em qualquer voz e qualquer saxofone (incluindo barítono e voz baixo).<br>' +
    '<b>Pro:</b> os <b>480 hinos completos</b>, qualquer voz e saxofone, gravação do vídeo completo e <b>PDF da partitura transposta</b> da voz e do saxofone escolhidos, com nomes das notas e letra.</p>';
  const REASON = {
    preview: '<p><b>Fim da prévia gratuita de 15 segundos.</b> Este hino continua no Pro.</p>',
    pdf: '<p><b>O PDF da partitura é um recurso Pro.</b></p>'
  };
  async function render() {
    const box = $('#proBody'); if (!box) return;
    const head = (REASON[PRO.reason] || '') + WHAT;
    if (PRO.ok) { box.innerHTML = '<p>✓ Pro ativo neste aparelho. Os 480 hinos estão liberados, completos, em qualquer voz e saxofone, com o PDF da partitura.</p>' + WHAT; return; }
    if (isNativeApp()) {
      box.innerHTML = head + '<p>Pagamento único de <b>' + priceTxt() + '</b> pela Google Play.</p>' +
        '<div class="recrow"><button id="proBuy">Comprar Pro — ' + priceTxt() + '</button><button id="proRestore">Restaurar compra</button></div>' +
        '<p class="footnote" id="proMsg" aria-live="polite"></p>';
      $('#proBuy').onclick = () => { $('#proMsg').textContent = 'Abrindo a Google Play…'; try { AndroidBridge.buyPro(); } catch (e) { $('#proMsg').textContent = 'Compra indisponível neste aparelho.'; } };
      $('#proRestore').onclick = () => { $('#proMsg').textContent = 'Consultando a Google Play…'; try { AndroidBridge.restorePro(); } catch (e) { $('#proMsg').textContent = 'Sem conexão com a Google Play.'; } };
      return;
    }
    const dev = await device();
    box.innerHTML = head +
      '<p>Pagamento único via Pix · <b>' + priceTxt() + '</b>.</p>' +
      '<p><b>1. Pague via Pix</b></p><div class="recrow"><button id="proCopyPix">Copiar Pix copia e cola</button><button id="proCopyKey">Copiar chave</button></div>' +
      '<p class="footnote">Chave: ' + CFG.pixKey + '</p>' +
      '<p><b>2. Envie o comprovante</b></p><div class="recrow"><a class="btnlink" id="proWa" target="_blank" rel="noopener">Enviar no WhatsApp</a></div>' +
      '<p class="footnote">Você recebe um código de uso único, válido neste aparelho.</p>' +
      '<p><b>3. Digite o código</b></p><div class="recrow"><input id="proCode" placeholder="PRO-XXXX-XXXX" autocapitalize="characters" autocomplete="off" style="flex:2;padding:10px;border-radius:10px;background:#111;color:#fff;border:1px solid #3a3a3a"><button id="proGo">Ativar</button></div>' +
      '<p class="footnote" id="proMsg" aria-live="polite"></p>';
    $('#proCopyPix').onclick = () => copy(pixPayload(), 'Pix copia e cola copiado! Cole no app do seu banco.');
    $('#proCopyKey').onclick = () => copy(CFG.pixKey, 'Chave Pix copiada!');
    $('#proWa').href = 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent('Olá! Paguei o Pro do Sax 3D CCB via Pix (' + priceTxt() + '). Segue o comprovante. (aparelho ' + dev.slice(0, 10) + ')');
    $('#proGo').onclick = async () => {
      const m = $('#proMsg'); const code = $('#proCode').value.trim();
      if (!code) { m.textContent = 'Digite o código.'; return; }
      m.textContent = 'Verificando…';
      try {
        const r = await call({ acao: 'ativar', codigo: code, dispositivo: dev });
        if (r && r.ok) { PRO.dev = dev; unlock(code.toUpperCase()); }
        else m.textContent = MSG[r && r.erro] || 'Não foi possível ativar.';
      } catch (e) { m.textContent = 'Sem conexão com o servidor. Conecte-se à internet e tente de novo.'; }
    };
  }
  function open(reason) {
    PRO.reason = reason || null;
    const md = $('#proModal'); if (md) { md.classList.add('show'); render(); }
  }

  window.SaxPro = {
    app: CFG.app, price: CFG.price, productId: CFG.productId,
    freeHymns: CFG.freeHymns, previewSec: CFG.previewSec,
    isPro: () => PRO.ok,
    isPreviewHymn,
    /* segundos de música liberados neste hino (Infinity = completo) */
    previewLimit: n => isPreviewHymn(n) ? CFG.previewSec : Infinity,
    open, refresh,
    onUnlock: fn => listeners.push(fn),
    /* true se pode usar o recurso Pro; senão abre o paywall e devolve false */
    guard: reason => { if (PRO.ok) return true; open(reason); return false; }
  };
  window.__proResult = function (ok, msg) {
    if (ok) unlock('GOOGLE PLAY');
    else { const m = $('#proMsg'); if (m) m.textContent = msg || 'Não foi possível concluir. Tente de novo.'; }
  };
  load();
  document.addEventListener('DOMContentLoaded', () => {
    refresh();
    const b = $('#proBtn'); if (b) b.onclick = () => open(null);
    const close = $('#closePro'); if (close) close.onclick = () => $('#proModal').classList.remove('show');
    const md = $('#proModal');
    if (md) md.addEventListener('click', e => { if (e.target === md) md.classList.remove('show') });
    if (native()) { try { AndroidBridge.checkPro(); } catch (e) { } }
  });
})();
