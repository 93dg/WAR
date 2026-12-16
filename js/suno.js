/* WAR · Prompts y texto del episodio listos para copiar y pegar en Suno, en partes de hasta 5.000 caracteres. */
(function () {
  'use strict';
  var W = window.WAR, U = window.WARUI, esc = W.esc, actual = null, host = null;
  var MAX = 5000;   // límite de Suno por generación, indicado por el usuario

  function miles(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  /* Sin marcas de pausa: en Suno los corchetes se leen como instrucciones. Cada párrafo, separado por una línea en blanco. */
  function limpio(script) {
    return (script || '').replace(/\[pausa(?:\s+\d+)?\]/g, '').split(/\n\s*\n/).map(function (p) { return p.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
  }
  /* Pronunciación de España: la c suave (ce, ci) y la z se escriben θ; si no, Suno las lee como s. */
  function conTheta(t) { return t.replace(/c(?=[eiéíEIÉÍ])/g, 'θ').replace(/C(?=[eiéíEIÉÍ])/g, 'Θ').replace(/z/g, 'θ').replace(/Z/g, 'Θ'); }
  function partes(pars, max) {
    var r = [], cur = [], n = 0;
    pars.forEach(function (p) {
      if (cur.length && n + p.length + 2 > max) { r.push(cur.join('\n\n')); cur = []; n = 0; }
      cur.push(p); n += p.length + 2;
    });
    if (cur.length) r.push(cur.join('\n\n'));
    return r;
  }

  function pintar() {
    if (!host || !actual) return;
    var th = U.get('episodio', 'theta', 'si') === 'si', pr = limpio(actual.script);
    if (th) pr = pr.map(conTheta);
    var ps = partes(pr, MAX);
    var total = ps.reduce(function (a, p) { return a + p.length; }, 0);
    var P = window.WARPROMPTS, np = ((W.datos().prompts || []).filter(function (p) { return p.tipo !== 'ajustes'; })).length;
    var h = U.filtro('episodio', 'theta', 'Pronunciación', [['si', 'Con θ'], ['no', 'Normal']], 'si');
    h += ps.map(function (p, i) {
      return '<details class="sub"><summary class="fil-r"><span class="t">' + esc(ps.length > 1 ? 'Parte ' + (i + 1) + ' de ' + ps.length : 'Texto completo') + '</span><span class="d">' + esc(miles(p.length) + ' car.') + '</span>' +
        U.accion('Copiar', 'data-suno="' + i + '"') + '</summary><div class="cuerpo">' + esc(p) + '</div></details>';
    }).join('');
    /* Dos apartados distintos: los estilos (prompts, antiestilo, configuración) y el texto que se pega en Suno. */
    host.innerHTML = (P ? U.grupo('episodio', 'suno-estilos', 'Estilos de Suno', np + (np === 1 ? ' prompt' : ' prompts'), P.html(), false) : '') +
      U.grupo('episodio', 'suno-texto', 'Texto para Suno', miles(total) + ' car.', h, true);
    host.__partes = ps;
  }

  function copiar(txt, b) {
    function ok() { b.textContent = 'Copiado'; setTimeout(function () { b.textContent = 'Copiar'; }, 1500); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fallback); else fallback();
    function fallback() {
      var t = document.createElement('textarea'); t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); ok(); } catch (e) { b.textContent = 'No se pudo copiar'; } document.body.removeChild(t);
    }
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || !host || !host.contains(b)) return;
    if (b.dataset.fil === 'episodio.theta') { ev.preventDefault(); ev.stopPropagation(); W._filAbierto = 'episodio.theta'; pintar(); return; }
    if (b.dataset.filv === 'episodio.theta') { ev.preventDefault(); ev.stopPropagation(); W._filAbierto = null; U.set('episodio', 'theta', b.dataset.v2); pintar(); return; }
    if (b.dataset.suno != null) { ev.preventDefault(); ev.stopPropagation(); copiar(host.__partes[+b.dataset.suno], b); return; }
  }, true);

  window.WARSUNO = { conTheta: conTheta, bloque: function (e, el) { actual = e; host = el; if (window.WARPROMPTS) { window.WARPROMPTS.reiniciar(); window.WARPROMPTS.alRepintar(pintar); } pintar(); } };
})();
