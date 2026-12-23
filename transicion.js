/* Marca el curso elegido en el inicio para que su título viaje a la página del curso
   y, al volver, regrese a su botón. Los estilos están en transicion.css.
   Va en el <head> de index.html (sin defer) porque debe estar listo antes de pintar. */
(function () {
  function pagina(url) {
    return new URL(url, location.href).pathname.split('/').pop().replace(/\.html$/, '').replace(/-en$/, '');
  }
  function boton(url) {
    var p = url && pagina(url);
    return p && Array.from(document.querySelectorAll('.courses a')).find(function (a) { return pagina(a.href) === p; });
  }
  function marcar(a, transicion) {
    var titulo = a.querySelector('span');
    titulo.style.viewTransitionName = 'titulo-curso';
    var limpiar = function () { titulo.style.viewTransitionName = ''; };
    transicion.finished.then(limpiar, limpiar);
  }

  // Al salir del inicio hacia un curso
  window.addEventListener('pageswap', function (e) {
    var a = e.viewTransition && e.activation && boton(e.activation.entry.url);
    if (a) marcar(a, e.viewTransition);
  });

  // Al volver de un curso al inicio
  window.addEventListener('pagereveal', function (e) {
    var de = window.navigation && navigation.activation && navigation.activation.from;
    var a = e.viewTransition && de && boton(de.url);
    if (!a) return;
    var r = a.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) a.scrollIntoView({ block: 'center', behavior: 'instant' });
    marcar(a, e.viewTransition);
  });
})();
