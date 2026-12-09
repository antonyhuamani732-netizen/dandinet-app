// PANTALLA DE PRESENTACIÓN (intro) — liviana: una imagen fija + el logo, sin animaciones dibujadas por código.
// - Modo (Perfil → Presentación al abrir, se guarda en ESTE dispositivo, localStorage "intro"):
//     "foto" (por defecto): fondo del pueblo con la red + logo, con un solo desvanecido suave
//     "gif": animación GIF de 640×360 que se reproduce una vez (solo se descarga en este modo)
//     "no": no se muestra
// - Se muestra una vez por sesión del navegador (sessionStorage "introVista").
// - Dura al menos 2,3 s (el GIF, lo que dura su animación) y se cierra sola cuando la app avisa
//   que terminó de cargar (evento "app-lista"); tope de seguridad de 10 s.
// - Se salta con clic, toque, Esc, Enter, Espacio o el botón "Saltar".
// - Con "reducir movimiento" del sistema no hay desvanecidos.
// Va como script clásico al inicio del <body> (no en línea: la CSP lo prohíbe) para salir antes que la app.
(function () {
  var MIN_MS = 2300, MIN_GIF_MS = 3400, TOPE_MS = 10000;
  var cerrarActual = null;     // la presentación que está en pantalla (para cerrarla bien antes de abrir otra)

  function modo() {
    try { var m = localStorage.getItem('intro'); return m === 'gif' || m === 'no' ? m : 'foto'; } catch (e) { return 'foto'; }
  }
  function quieto() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }

  function mostrar(m, forzado) {
    if (cerrarActual) cerrarActual(true);      // "Ver ahora" dos veces: se apaga la anterior con sus relojes y teclas
    var el = document.createElement('div');
    el.id = 'intro';
    el.className = 'intro' + (m === 'gif' ? ' gif' : '') + (quieto() ? ' quieto' : '');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Presentación de D@NDINET');
    el.innerHTML = m === 'gif'
      ? '<img class="intro-gif" src="img/intro.gif" alt="D@NDINET, internet y TV por cable" width="640" height="360">'
      : '<picture class="intro-fondo">' +
          '<source media="(max-width: 820px)" srcset="img/intro-960.webp" type="image/webp">' +
          '<img src="img/intro-1920.webp" alt="" width="1181" height="778" decoding="async">' +
        '</picture>' +
        '<div class="intro-velo"></div>' +
        '<div class="intro-centro">' +
          '<img class="intro-logo" src="img/intro-logo.webp" alt="D@NDINET" width="420" height="368">' +
          '<p class="intro-lema">Internet y TV por cable</p>' +
          '<p class="intro-sub">Cobranza y control de clientes</p>' +
        '</div>';
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'intro-saltar'; b.textContent = 'Saltar';
    el.appendChild(b);
    document.body.appendChild(el);
    document.documentElement.classList.add('con-intro');

    var t0 = Date.now(), minimo = m === 'gif' ? MIN_GIF_MS : MIN_MS, cerrada = false, lista = forzado || !!window.__appLista;
    function cerrar(inmediato) {
      if (cerrada) return;
      cerrada = true;
      if (cerrarActual === cerrar) cerrarActual = null;
      try { sessionStorage.setItem('introVista', '1'); } catch (e) { /* sin almacenamiento: se verá otra vez */ }
      document.removeEventListener('keydown', tecla, true);
      document.removeEventListener('app-lista', alListo);
      clearTimeout(tope);
      document.documentElement.classList.remove('con-intro');
      var quitar = function () { if (el.parentNode) el.parentNode.removeChild(el); };
      if (inmediato === true || quieto()) quitar();
      else { el.classList.add('saliendo'); setTimeout(quitar, 450); }
      var v = document.getElementById('vista');
      if (v && !document.getElementById('app').hidden) try { v.focus({ preventScroll: true }); } catch (e) { /* sin foco */ }
    }
    function intentar() { if (lista) setTimeout(cerrar, Math.max(0, minimo - (Date.now() - t0))); }
    function alListo() { lista = true; intentar(); }
    function tecla(e) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); cerrar(); }
      else if (e.key === 'Tab') { e.preventDefault(); b.focus(); }   // el foco no se va a lo que está detrás
    }
    cerrarActual = cerrar;
    el.addEventListener('click', function () { cerrar(); });
    document.addEventListener('keydown', tecla, true);
    document.addEventListener('app-lista', alListo);
    var tope = setTimeout(function () { cerrar(); }, TOPE_MS);
    try { b.focus({ preventScroll: true }); } catch (e) { /* sin foco */ }
    intentar();
  }

  // "Ver ahora" desde Perfil: se muestra aunque ya se haya visto (con el modo elegido; "no" muestra la foto)
  window.verIntro = function (m) { var x = m || modo(); mostrar(x === 'no' ? 'foto' : x, true); };

  var m = modo(), vista = false;
  try { vista = sessionStorage.getItem('introVista') === '1'; } catch (e) { /* sin almacenamiento */ }
  if (m !== 'no' && !vista) mostrar(m, false);
})();
