/* WAR · Componentes compartidos (GUIA_DISENO.md): grupo plegable, selector de opciones siempre visibles, fila compacta y estado recordado en el servidor. */
(function () {
  'use strict';
  var W = window.WAR, esc = W.esc, guardando = null;

  function doc() {
    var D = W.datos(); D.ui = D.ui || []; var d = D.ui.filter(function (x) { return x.id === 'estado'; })[0];
    if (!d) { d = { id: 'estado' }; D.ui.push(d); } return d;
  }
  function get(sec, k, def) { var s = doc()[sec]; return s && s[k] !== undefined ? s[k] : def; }
  function set(sec, k, v) {
    var d = doc(); d[sec] = d[sec] || {}; if (d[sec][k] === v) return; d[sec][k] = v;
    clearTimeout(guardando);
    guardando = setTimeout(function () {
      var datos = Object.assign({}, d); delete datos.id;
      W.sb.from('war_docs').upsert({ coleccion: 'ui', id: 'estado', datos: datos, actualizado: new Date().toISOString() });
    }, 600);
  }

  /* Grupo plegable. El estado abierto o cerrado se recuerda por sección. */
  function grupo(sec, id, titulo, cifra, cuerpo, porDefecto) {
    var abierto = get(sec, 'g.' + id, porDefecto);
    return '<details class="grupo" data-ui="' + esc(sec) + '" data-g="' + esc(id) + '"' + (abierto ? ' open' : '') + '><summary><span>' + esc(titulo) + '</span><span class="cif">' + esc(cifra) + '</span></summary>' + cuerpo + '</details>';
  }
  /* Fila compacta: título a la izquierda, dato a la derecha, acción como palabra de acento. */
  function fila(izq, der, accion, cls) {
    return '<div class="fil-r' + (cls ? ' ' + cls : '') + '"><span class="t">' + esc(izq) + '</span>' + (der ? '<span class="d' + (cls === 'venc' ? ' venc' : '') + '">' + esc(der) + '</span>' : '') + (accion || '') + '</div>';
  }
  function accion(txt, attrs) { return '<button type="button" class="acc" ' + attrs + '>' + esc(txt) + '</button>'; }
  /* Selector de opciones: todas visibles a la vez, la elegida con borde; un toque cambia. Con rótulo a la izquierda. */
  function filtro(sec, k, rotulo, opciones, def) {
    var v = get(sec, k, def);
    return '<div class="fil"><span class="mut peq">' + esc(rotulo) + '</span>' + opciones.map(function (o) {
      return '<button type="button" class="chip' + (o[0] === v ? ' on' : '') + '" data-filv="' + esc(sec + '.' + k) + '" data-v2="' + esc(o[0]) + '" aria-pressed="' + (o[0] === v) + '">' + esc(o[1]) + '</button>';
    }).join('') + '</div>';
  }

  document.addEventListener('toggle', function (ev) {
    var d = ev.target; if (d && d.tagName === 'DETAILS' && d.dataset.ui) set(d.dataset.ui, 'g.' + d.dataset.g, d.open);
  }, true);

  window.WARUI = { get: get, set: set, grupo: grupo, fila: fila, accion: accion, filtro: filtro };
})();
