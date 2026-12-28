/* Sax 3D CCB — estrutura preparada para o Pro (NADA travado nesta etapa).
   Proposta espelhando o DigitaHinos Sax antigo, para W decidir depois:
   - preço de referência do antigo: R$ 19,90 (pagamento único);
   - grátis: hinos 1–50 completos no site/PWA (1–5 na Play, com anúncio
     premiado liberando 1 hino por 1h) e prévia de 15s nos demais, qualquer voz;
   - Pro: 480 hinos completos, qualquer voz/saxofone, PDF da partitura e
     hinário PDF; gravação de vídeo completa só no Pro (a decidir);
   - tabela de licenças: usar app próprio 'sax-3d' (o antigo usa 'sax'),
     para não misturar códigos; na Play, compra direta sem Pix.
   Quando W aprovar a divisão, a trava entra aqui (guard) e na interface,
   sem mexer no resto do aplicativo. */
(function () {
  'use strict';
  window.SaxPro = {
    app: 'sax-3d',
    isPro: () => true,          // etapa de construção: tudo liberado
    guard: () => true           // futuro: devolve false e abre o paywall
  };
})();
