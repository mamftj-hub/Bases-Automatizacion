/* Magnification: los iconos crecen suavemente según lo cerca que esté el cursor.
   Uso: agrega data-magnify a cualquier fila de iconos (enlaces como hijos directos). */
(function () {
  var MAX = 2.4;      // tamaño máximo del icono bajo el cursor (1 = sin efecto)
  var ALCANCE = 150;  // distancia en px a la que un icono empieza a crecer
  var SUAVE = 90;     // suavidad en ms (más alto = más lento)

  var mouse = window.matchMedia('(hover:hover) and (pointer:fine)');
  var calma = window.matchMedia('(prefers-reduced-motion:reduce)');

  document.querySelectorAll('[data-magnify]').forEach(function (fila) {
    var iconos = Array.from(fila.children).map(function (el) { return { el: el, s: 1, meta: 1 }; });
    var x = 0, y = 0, dentro = false, foco = null, cuadro = 0, antes = 0;

    function pintar(ahora) {
      var dt = Math.min(ahora - antes, 50), k = 1 - Math.exp(-dt / SUAVE), quieto = true;
      antes = ahora;

      // Las medidas de reposo no cambian con transform, así el efecto no tiembla
      var r = fila.getBoundingClientRect();
      iconos.forEach(function (i) {
        i.w = i.el.offsetWidth;
        i.izq = r.left + i.el.offsetLeft - fila.offsetLeft;
        var d = Infinity;
        if (dentro) d = Math.hypot(x - i.izq - i.w / 2, y - (r.top + i.el.offsetTop - fila.offsetTop) - i.el.offsetHeight / 2);
        else if (foco) d = Math.abs(i.el.offsetLeft - foco.offsetLeft);
        i.meta = d < ALCANCE ? 1 + (MAX - 1) * (1 + Math.cos(Math.PI * d / ALCANCE)) / 2 : 1;
        i.s += (i.meta - i.s) * k;
        if (Math.abs(i.meta - i.s) < .002) i.s = i.meta; else quieto = false;
      });

      // Los vecinos se apartan, tomando como punto fijo el cursor (o el icono con foco)
      var px = dentro || !foco ? x : r.left + foco.offsetLeft - fila.offsetLeft + foco.offsetWidth / 2;
      var ancla = 0, suma = 0;
      iconos.forEach(function (i) {
        i.extra = i.w * (i.s - 1);
        ancla += i.extra * Math.max(0, Math.min(1, (px - i.izq) / i.w));
      });
      iconos.forEach(function (i) {
        var dx = suma + i.extra / 2 - ancla;
        suma += i.extra;
        i.el.style.transform = i.s === 1 && Math.abs(dx) < .05 ? '' : 'translateX(' + dx.toFixed(2) + 'px) scale(' + i.s.toFixed(3) + ')';
      });
      cuadro = quieto ? 0 : requestAnimationFrame(pintar);
    }
    function mover() {
      if (!cuadro) { antes = performance.now(); cuadro = requestAnimationFrame(pintar); }
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || !mouse.matches || calma.matches) return;
      var r = fila.getBoundingClientRect();
      var cerca = e.clientX > r.left - ALCANCE && e.clientX < r.right + ALCANCE &&
                  e.clientY > r.top - ALCANCE && e.clientY < r.bottom + ALCANCE;
      if (!cerca && !dentro) return;
      if (cerca) { x = e.clientX; y = e.clientY; }
      dentro = cerca;
      mover();
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () {
      if (dentro) { dentro = false; mover(); }
    });
    fila.addEventListener('focusin', function (e) {
      if (calma.matches || !e.target.matches(':focus-visible')) return;
      foco = e.target; mover();
    });
    fila.addEventListener('focusout', function () { if (foco) { foco = null; mover(); } });
  });
})();
