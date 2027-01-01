// Recorridos del tubo. Cada punto es [x, y, profundidad, grosor]. Las medidas son px de la página.
// «portada» pinta la primera pantalla y «Por qué nació» con un solo recorrido, para que el tubo siga de un panel al otro.
function nudo(cx, cy, k, giro, corte, prof, pasos = 20) {
  // Nudo simple abierto en una punta (un trébol cortado).
  const s = [], c = Math.cos(giro), d = Math.sin(giro);
  for (let i = 0; i <= pasos; i++) {
    const t = Math.PI + corte + (2 * Math.PI - 2 * corte) * i / pasos;
    const x = Math.sin(t) + 2 * Math.sin(2 * t), y = -(Math.cos(t) - 2 * Math.cos(2 * t));
    s.push([cx + k * (x * c - y * d), cy + k * (x * d + y * c), -Math.sin(3 * t) * prof, 1]);
  }
  return s;
}
const ESCENAS = {
  // Pantallas anchas
  portada: {
    ancho: 1440, alto: 2120, escala: 1.6, salida: 1.3, calidad: .8,
    tubos: [{ radio: 60, puntaFinal: true, puntos: [
      [-180, 420, 0, 1.15], [0, 430, 20, 1.1], [135, 525, 40, 1.05],
      ...nudo(262, 815, 104, Math.PI, .74, 78),
      [475, 515, 30, 1.05], [680, 420, 0, 1.15], [930, 430, -30, 1.2], [1180, 540, -50, 1.25], [1350, 720, -60, 1.25], [1415, 950, -60, 1.2], [1400, 1210, -40, 1.2],
      [1330, 1440, 0, 1.3], [1170, 1640, 0, 1.45], [930, 1740, 0, 1.55], [690, 1690, 0, 1.55], [560, 1520, 0, 1.6]
    ] }],
    recortes: [{ nombre: 'inicio', x: 0, y: 0, ancho: 1440, alto: 1200 }, { nombre: 'origen', x: 0, y: 1208, ancho: 1440, alto: 900 }]
  },
  // Celular. Aquí el tubo sale por la derecha y vuelve a entrar en el siguiente panel.
  celular: {
    ancho: 390, alto: 1150, escala: 3, salida: 2, calidad: .78,
    tubos: [
      { radio: 28, puntos: [
        [-70, 150, 0, 1.1], [20, 118, 10, 1.1], [92, 138, 20, 1],
        ...nudo(178, 268, 52, Math.PI, .74, 38),
        [270, 120, 10, 1], [335, 100, 0, 1.05], [400, 170, -20, 1.1], [470, 300, -20, 1.1]
      ] },
      { radio: 34, puntaFinal: true, puntos: [[470, 540, 0], [400, 610, 0, 1.05], [365, 720, 0, 1.1], [300, 835, 0, 1.2], [180, 885, 0, 1.3], [85, 815, 0, 1.4]] }
    ],
    recortes: [{ nombre: 'celular-inicio', x: 0, y: 0, ancho: 390, alto: 520 }, { nombre: 'celular-origen', x: 0, y: 528, ancho: 390, alto: 620 }]
  },
  // El tubo ya sin nudo, en «Nosotros»
  final: {
    ancho: 1440, alto: 420, escala: 1.6, salida: 1.3, calidad: .8,
    tubos: [{ radio: 74, puntos: [[-200, 250, 0], [120, 210, 0, 1.05], [520, 190, 0], [940, 230, 0, 1.08], [1300, 200, 0], [1640, 160, 0]] }]
  },
  'celular-final': {
    ancho: 390, alto: 240, escala: 3, salida: 2, calidad: .78,
    tubos: [{ radio: 34, puntos: [[-80, 140, 0], [60, 118, 0, 1.05], [210, 112, 0], [330, 130, 0, 1.06], [470, 110, 0]] }]
  }
};
