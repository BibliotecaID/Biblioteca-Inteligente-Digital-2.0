/* PORTADA DE BID-M. Cada bloque funciona por separado. */

/* Esfera de materias. La lista está en datos/materias.js */
(() => {
  const GIRO = 14;            // grados por segundo cuando gira sola
  const GIRO_SCROLL = .14;    // grados que avanza por cada pixel de scroll
  const INCLINACION = -9;     // inclinación de descanso
  const ESPERA = 6000;        // tiempo que se queda quieta en la materia elegida
  // Cada anillo lleva su altura en la esfera, el tamaño de sus piezas y qué materias muestra
  const ANILLOS = [
    { lat: 0,   ancho: .98, alto: .66, giro: 0,  orden: [0, 1, 2, 3, 4, 5] },
    { lat: 46,  ancho: .66, alto: .6,  giro: 30, orden: [3, 4, 5, 0, 2] },
    { lat: -46, ancho: .66, alto: .6,  giro: 30, orden: [5, 3, 1, 2, 4] }
  ];
  const por = id => document.getElementById(id), materias = window.MATERIAS;
  const marco = por('esfera'), esfera = por('esfera-giro'), texto = por('materia-elegida'), pausa = por('esfera-pausa');
  if (!marco || !materias) return;
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
  const piezas = [];

  for (const a of ANILLOS) a.orden.forEach((n, i) => {
    const m = materias[n % materias.length], principal = a.lat === 0;
    // Las seis del centro son botones. Las demás repiten materias y solo responden al mouse o al dedo
    const pieza = document.createElement(principal ? 'button' : 'div');
    const lon = a.giro + i * 360 / a.orden.length;
    pieza.className = 'materia ' + m.color;
    if (principal) { pieza.type = 'button'; pieza.setAttribute('aria-label', `${m.nombre}, ${m.estado}`); }
    else pieza.setAttribute('aria-hidden', 'true');
    for (const [k, v] of Object.entries({ fondo: `var(--${m.color})`, ancho: a.ancho, alto: a.alto, lon: lon + 'deg', lat: a.lat + 'deg' })) pieza.style.setProperty('--' + k, v);
    const cara = Object.assign(document.createElement('span'), { className: 'cara' });
    const nombre = Object.assign(document.createElement('span'), { className: 'titular', textContent: m.nombre });
    cara.append(Object.assign(document.createElement('img'), { src: `assets/stickers/${m.sticker}.svg`, alt: '', width: 200, height: 196, draggable: false }), nombre);
    pieza.append(cara, Object.assign(document.createElement('span'), { className: 'cara dentro' }));
    esfera.append(pieza);
    piezas.push({ pieza, nombre, m, lon, lat: a.lat });
  });
  por('mando').hidden = false;

  // Cada nombre llena el ancho de su pieza
  const ajusta = () => { for (const { pieza, nombre } of piezas) pieza.style.setProperty('--ajuste', (parseFloat(getComputedStyle(nombre).fontSize) / nombre.offsetWidth * .98).toFixed(4)); };
  ajusta();
  document.fonts.ready.then(ajusta);

  let giro = 20, inclina = INCLINACION, vGiro = 0, vInclina = 0, empuje = 0;
  let destino = null, hasta = 0, arrastre = null, movido = false, elegida = -1;
  let pausada = sinMovimiento.matches, visible = false, cuadro = 0, antes = 0, ultimoY = scrollY;

  const pinta = () => { esfera.style.transform = `rotateX(${inclina.toFixed(2)}deg) rotateY(${giro.toFixed(2)}deg)`; };
  const acerca = (dt, ritmo) => 1 - Math.exp(-dt * ritmo);

  function paso(ahora) {
    const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora;
    if (destino) {
      const k = sinMovimiento.matches ? 1 : acerca(dt, 6);
      giro += (destino.giro - giro) * k; inclina += (destino.inclina - inclina) * k;
      empuje = vGiro = vInclina = 0;
      if (ahora > hasta) suelta();
    } else if (!arrastre) {
      vGiro += ((pausada ? 0 : GIRO) - vGiro) * acerca(dt, 1.8);
      vInclina *= Math.exp(-dt * 3);
      const e = empuje * acerca(dt, 8); empuje -= e;
      giro += vGiro * dt + e;
      inclina = Math.max(-80, Math.min(80, inclina + vInclina * dt));
      if (!pausada) inclina += (INCLINACION - inclina) * acerca(dt, .5);
    }
    pinta();
    cuadro = visible ? requestAnimationFrame(paso) : 0;
  }
  function suelta() {
    destino = null;
    for (const p of piezas) p.pieza.classList.remove('elegida');
  }
  function elige(p, tiempo = ESPERA) {
    suelta();
    destino = { giro: giro + ((-p.lon - giro) % 360 + 540) % 360 - 180, inclina: -p.lat };
    hasta = performance.now() + tiempo;
    p.pieza.classList.add('elegida');
    elegida = materias.indexOf(p.m);
    texto.textContent = `${p.m.nombre}. ${p.m.estado}`;
    if (p.m.enlace) texto.append(' ', Object.assign(document.createElement('a'), { href: p.m.enlace, textContent: 'Abrir' }));
  }

  // Mover con el mouse o con el dedo
  marco.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return;
    movido = false;
    arrastre = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, x0: e.clientX, y0: e.clientY };
  });
  addEventListener('pointermove', e => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    if (!movido) {
      if (Math.hypot(e.clientX - arrastre.x0, e.clientY - arrastre.y0) < 6) return;
      movido = true; suelta(); marco.setPointerCapture(e.pointerId); marco.classList.add('moviendo');
    }
    const g = 62 / (marco.clientHeight / 2.24), dx = (e.clientX - arrastre.x) * g, dy = (e.clientY - arrastre.y) * g;
    const dt = Math.max(.008, (e.timeStamp - arrastre.t) / 1000);
    giro += dx; inclina = Math.max(-80, Math.min(80, inclina - dy));
    vGiro = vGiro * .6 + dx / dt * .4; vInclina = vInclina * .6 - dy / dt * .4;
    Object.assign(arrastre, { x: e.clientX, y: e.clientY, t: e.timeStamp });
  });
  const termina = e => {
    if (!arrastre || e.pointerId !== arrastre.id) return;
    if (!movido || e.timeStamp - arrastre.t > 90 || sinMovimiento.matches) vGiro = vInclina = 0;
    vGiro = Math.max(-500, Math.min(500, vGiro)); vInclina = Math.max(-300, Math.min(300, vInclina));
    arrastre = null; marco.classList.remove('moviendo');
  };
  addEventListener('pointerup', termina);
  addEventListener('pointercancel', termina);

  // Elegir una materia
  marco.addEventListener('click', e => {
    if (movido && e.detail) { movido = false; return; }
    const p = piezas.find(p => p.pieza === e.target.closest('.materia'));
    if (p) elige(p);
  });
  for (const p of piezas) if (!p.lat) {
    p.pieza.addEventListener('focus', () => { if (p.pieza.matches(':focus-visible')) elige(p, Infinity); });
    p.pieza.addEventListener('blur', () => { if (hasta === Infinity) hasta = 0; });
  }
  const cambia = d => elige(piezas[(elegida < 0 ? (d > 0 ? 0 : materias.length - 1) : elegida + d + materias.length) % materias.length]);
  por('materia-anterior').addEventListener('click', () => cambia(-1));
  por('materia-siguiente').addEventListener('click', () => cambia(1));

  // Pausar o seguir
  const rotula = () => { pausa.textContent = pausada ? 'Girar esfera' : 'Pausar giro'; };
  pausa.addEventListener('click', () => { pausada = !pausada; if (!pausada) suelta(); rotula(); });
  rotula();

  // El scroll también la hace girar. Si no se ve en pantalla, descansa
  addEventListener('scroll', () => {
    if (visible && !destino && !arrastre && !pausada) empuje += (scrollY - ultimoY) * GIRO_SCROLL;
    ultimoY = scrollY;
  }, { passive: true });
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !cuadro) { antes = performance.now(); cuadro = requestAnimationFrame(paso); }
  }).observe(marco);
  pinta();
})();

/* Método. En pantallas anchas, cada botón cambia el ejemplo de la derecha */
(() => {
  const pasos = [...document.querySelectorAll('.paso')];
  for (const paso of pasos) {
    paso.querySelector('.ver').addEventListener('click', () => {
      for (const p of pasos) {
        p.classList.toggle('activo', p === paso);
        p.querySelector('.ver').setAttribute('aria-pressed', p === paso);
      }
    });
  }
})();

/* Practica. 2x + 10 = 16 */
(() => {
  const hoja = document.getElementById('practica');
  const pistas = {
    2: 'Todavía no. Si x vale 2, arriba suman 14 y abajo hay 16. La tira de arriba se queda corta.',
    3: 'Correcto. 2 por 3 son 6, y 6 más 10 son 16. Las dos tiras miden lo mismo.',
    6: 'Todavía no. Si x vale 6, arriba suman 22. Primero quítale el 10 a los dos lados y mira cuánto queda.'
  };
  const respuesta = hoja.querySelector('.respuesta'), botones = [...hoja.querySelectorAll('[data-x]')], equis = hoja.querySelectorAll('.b-x');
  for (const boton of botones) boton.addEventListener('click', () => {
    for (const b of botones) b.setAttribute('aria-pressed', b === boton);
    for (const x of equis) x.style.setProperty('--v', boton.dataset.x);
    respuesta.textContent = pistas[boton.dataset.x];
  });
})();

/* Ponte a prueba. 3x + 5 = 20 */
document.getElementById('prueba').addEventListener('submit', evento => {
  evento.preventDefault();
  const campo = document.getElementById('valor-x'), texto = campo.value.trim().replace(',', '.');
  const valor = Number(texto), respuesta = document.getElementById('prueba-respuesta');
  const bien = texto !== '' && valor === 5;
  if (texto === '' || Number.isNaN(valor)) respuesta.textContent = 'Escribe un número, por ejemplo 2.';
  else if (bien) respuesta.textContent = 'Correcto. 3 por 5 son 15, y 15 más 5 son 20.';
  else respuesta.textContent = `Todavía no. Con ${campo.value.trim()} el lado izquierdo da ${Number((3 * valor + 5).toFixed(2))} y tiene que dar 20. Inténtalo otra vez.`;
  if (!bien) campo.select();
});

/* Muestra de simulador. Tiro con 10 m/s y gravedad de 9.8 m/s², sin aire */
(() => {
  const v = 10, g = 9.8, escala = 50, x0 = 40, y0 = 272;
  const control = document.getElementById('angulo'), por = id => document.getElementById(id);
  if (!control) return; // el bloque está guardado en herramientas/guardado
  let encontrado = false;
  function dibuja() {
    const grados = Number(control.value), a = grados * Math.PI / 180;
    const alcance = v * v * Math.sin(2 * a) / g, altura = (v * Math.sin(a)) ** 2 / (2 * g);
    let d = '';
    for (let i = 0; i <= 40; i++) {
      const x = alcance * i / 40, y = x * Math.tan(a) - g * x * x / (2 * (v * Math.cos(a)) ** 2);
      d += (i ? 'L' : 'M') + (x0 + x * escala).toFixed(1) + ' ' + (y0 - y * escala).toFixed(1);
    }
    por('sim-borde').setAttribute('d', d);
    por('sim-tubo').setAttribute('d', d);
    por('sim-pelota').setAttribute('cx', (x0 + alcance * escala).toFixed(1));
    por('sim-angulo').textContent = grados + '°';
    control.setAttribute('aria-valuetext', grados + ' grados');
    if (grados === 45) encontrado = true;
    por('sim-resultado').textContent = `Llega a ${alcance.toFixed(1)} metros y sube ${altura.toFixed(1)}. ` +
      (grados === 45 ? 'Con 45 grados llega lo más lejos posible.' : encontrado ? 'Con 45 grados llegaba más lejos.' : 'Cambia el ángulo y busca el tiro más largo.');
  }
  control.addEventListener('input', dibuja);
  dibuja();
})();

/* Avisos. Al cerrar, el foco regresa al botón que lo abrió */
for (const boton of document.querySelectorAll('[data-abre]')) {
  const aviso = document.getElementById(boton.dataset.abre);
  boton.addEventListener('click', () => aviso.showModal());
  aviso.addEventListener('close', () => boton.focus());
  aviso.addEventListener('click', e => { if (e.target === aviso) aviso.close(); });
}
