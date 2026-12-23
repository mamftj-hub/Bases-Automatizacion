/* Brillo suave que acompaña al cursor.
   Toma el color de la paleta de cada página. Para usar otro color, define
   --glow-rgb en la etiqueta <html>, por ejemplo: style="--glow-rgb:240,125,30" */
(function () {
  var TAMANO = 240;       // diámetro del brillo en px
  var INTENSIDAD = 0.17;  // 0 = invisible, 1 = color sólido en el centro
  var RETRASO = 55;       // ms que tarda en alcanzar al cursor (0 = pegado a él)

  if (!window.matchMedia('(any-hover:hover) and (any-pointer:fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) RETRASO = 0;

  var c = 'rgba(var(--glow-rgb,var(--accent-rgb,var(--blue-rgb,31,91,255))),';
  var luz = document.createElement('div');
  luz.setAttribute('aria-hidden', 'true');
  luz.style.cssText = 'position:fixed;left:0;top:0;width:' + TAMANO + 'px;height:' + TAMANO + 'px;margin:' + (-TAMANO / 2) + 'px 0 0 ' + (-TAMANO / 2) + 'px;' +
    'border-radius:50%;pointer-events:none;z-index:60;opacity:0;transition:opacity .3s;will-change:transform;' +
    'background:radial-gradient(closest-side,' + c + INTENSIDAD + '),' + c + INTENSIDAD * .55 + ') 22%,' + c + INTENSIDAD * .2 + ') 55%,' + c + '0))';
  document.body.appendChild(luz);

  var x = 0, y = 0, px = 0, py = 0, visible = false, cuadro = 0, antes = 0;
  function pintar(ahora) {
    var k = RETRASO ? 1 - Math.exp(-Math.min(ahora - antes, 50) / RETRASO) : 1;
    antes = ahora;
    px += (x - px) * k; py += (y - py) * k;
    var llego = Math.abs(x - px) + Math.abs(y - py) < .3;
    if (llego) { px = x; py = y; }
    luz.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)';
    cuadro = llego ? 0 : requestAnimationFrame(pintar);
  }
  function ocultar() { visible = false; luz.style.opacity = 0; }

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return ocultar();
    x = e.clientX; y = e.clientY;
    if (!visible) { visible = true; px = x; py = y; luz.style.opacity = 1; }
    if (!cuadro) { antes = performance.now(); cuadro = requestAnimationFrame(pintar); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', ocultar);
})();
