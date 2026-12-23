/* Precio de cada banner del inicio según el país del visitante.
   Los precios se editan en index.html (data-mx, data-us, data-eu, data-co, data-latam, data-otro).
   OJO: si cambias un precio, cámbialo también en la página de ese curso. */
(function () {
  var EUROPA = 'AD AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS SE SI SK SM UA VA XK'.split(' ');
  var LATAM = 'AR BO BR CL CR CU DO EC GT HN NI PA PE PY SV UY VE BZ GY SR HT'.split(' ');
  function categoria(p) {
    p = (p || '').toUpperCase();
    if (p === 'MX') return 'mx';
    if (p === 'CO') return 'co';
    if (p === 'US' || p === 'PR') return 'us';
    if (EUROPA.indexOf(p) > -1) return 'eu';
    if (LATAM.indexOf(p) > -1) return 'latam';
    return 'otro';
  }
  function mostrar(cat) {
    document.querySelectorAll('.courses .js-precio').forEach(function (e) {
      e.textContent = e.getAttribute('data-' + cat) || e.getAttribute('data-otro');
    });
  }
  /* 1) Estimación inmediata por zona horaria */
  try {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    var MXTZ=/^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana)$/;
    var USTZ=/^(America\/(New_York|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Detroit|Boise|Juneau|Sitka|Nome|Adak|Menominee|Metlakatla|Yakutat|Puerto_Rico|Indiana\/.*|Kentucky\/.*|North_Dakota\/.*)|Pacific\/Honolulu)$/;
    var LATZ=/^America\/(Argentina\/.*|Buenos_Aires|La_Paz|Sao_Paulo|Fortaleza|Recife|Bahia|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Araguaina|Maceio|Santarem|Noronha|Eirunepe|Santiago|Punta_Arenas|Costa_Rica|Havana|Santo_Domingo|Guayaquil|Guatemala|Tegucigalpa|Managua|Panama|Lima|Asuncion|El_Salvador|Montevideo|Caracas|Belize|Guyana|Paramaribo|Port-au-Prince)$/;
    if (MXTZ.test(tz)) mostrar('mx');
    else if (tz === 'America/Bogota') mostrar('co');
    else if (USTZ.test(tz)) mostrar('us');
    else if (tz.indexOf('Europe/') === 0) mostrar('eu');
    else if (LATZ.test(tz)) mostrar('latam');
    else if (tz) mostrar('otro');
  } catch (e) {}
  /* 2) Confirmación por país real (dirección IP) */
  try {
    fetch('https://api.country.is/').then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.country) mostrar(categoria(d.country)); })
      .catch(function () {});
  } catch (e) {}
})();
