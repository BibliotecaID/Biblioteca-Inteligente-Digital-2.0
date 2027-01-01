// Dibuja los stickers de BID-M. Uso: node herramientas/stickers/generar.mjs
// Cada sticker tiene una cara, un canto (el grosor) y detalles. Guarda los SVG en assets/stickers/.
import {writeFileSync, mkdirSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const destino = resolve(dirname(fileURLToPath(import.meta.url)), '../../assets/stickers');
mkdirSync(destino, {recursive: true});
const C = {negro:'#000', blanco:'#fff', cielo:'#dceeff', azul:'#4da2ff', menta:'#55db9c', lavanda:'#e9ccff', brasa:'#fb4903', sol:'#ffd731', violeta:'#5c4ade', gris:'#ccc'};
const poli = (...p) => 'M' + p.map(q => q.join(' ')).join('L') + 'Z';

// forma: silueta que se extruye. cara: color. canto: color del grosor. extra: dibujo sobre la cara. gira: grados.
const S = {
  escuadra: {forma: 'M44 30Q44 18 54 26L168 142Q176 152 162 152H52Q44 152 44 144ZM70 84V126H112Z', cara: C.sol, canto: '#e0a800',
    extra: `<path d="M44 62H56M44 82H52M44 102H56M44 122H52M70 152V142M90 152V146M110 152V142M130 152V146"/>`, gira: -8},
  iman: {forma: 'M36 44H78V98A22 22 0 0 0 122 98V44H164V98A64 64 0 0 1 36 98Z', cara: C.brasa, canto: '#b53200',
    extra: `<path fill="${C.blanco}" d="M36 44H78V72H36ZM122 44H164V72H122Z"/><path d="M52 104A48 48 0 0 0 78 142" stroke="${C.blanco}"/>`, gira: 18},
  matraz: {forma: 'M78 26H122Q128 26 128 32Q128 38 122 38V76L164 144Q172 162 152 162H48Q28 162 36 144L78 76V38Q72 38 72 32Q72 26 78 26Z', cara: C.blanco, canto: C.gris,
    extra: `<path fill="${C.menta}" d="M62 102Q82 92 100 104T139 103L161 142Q169 159 152 159H48Q31 159 39 142Z"/><circle cx="82" cy="130" r="8" fill="${C.blanco}"/><circle cx="116" cy="140" r="5" fill="${C.blanco}"/><circle cx="106" cy="118" r="4" fill="${C.blanco}"/><path d="M78 38H122"/>`, gira: 0},
  hoja: {forma: 'M34 154Q18 62 92 40Q132 28 172 30Q178 76 160 112Q126 172 50 146L40 160Z', cara: C.menta, canto: '#1f9c63',
    extra: `<path d="M44 148Q84 92 148 54M84 106L82 70M110 84L112 56M78 114L116 124M106 88L142 92"/>`, gira: -4},
  chip: {forma: 'M62 44H72V30H84V44H94V30H106V44H116V30H128V44H138Q152 44 152 58V66H166V78H152V88H166V100H152V110H166V122H152V134Q152 148 138 148H128V162H116V148H106V162H94V148H84V162H72V148H62Q48 148 48 134V122H34V110H48V100H34V88H48V78H34V66H48V58Q48 44 62 44Z', cara: C.violeta, canto: '#37288f',
    extra: `<rect x="74" y="70" width="52" height="52" rx="8" fill="${C.sol}"/><circle cx="62" cy="58" r="4" fill="${C.blanco}"/><path d="M92 104L98 88H92L104 80M98 96H108L96 114"/>`, gira: -12},
  piramide: {forma: 'M84 44H116V66H134V92H152V118H170V148H30V118H48V92H66V66H84Z', cara: C.sol, canto: '#e0a800',
    extra: `<path fill="${C.brasa}" d="M90 66H110L118 148H82Z"/><path d="M89 82H111M87 98H113M85 114H115M84 130H117M66 66H134M48 92H84M116 92H152M30 118H84M116 118H170"/><path fill="${C.negro}" d="M94 50H106V66H94Z"/>`, gira: 5},
  lapiz: {forma: 'M62 22L98 22Q104 22 104 28V136L80 176L56 136V28Q56 22 62 22Z', cara: C.sol, canto: '#e0a800',
    extra: `<path fill="${C.lavanda}" d="M56 28Q56 22 62 22H98Q104 22 104 28V44H56Z"/><path fill="${C.gris}" d="M56 44H104V56H56Z"/><path fill="${C.blanco}" d="M56 136L64 130L72 136L80 130L88 136L96 130L104 136L80 176Z"/><path fill="${C.negro}" d="M73 164L80 176L87 164Z"/><path d="M72 56V134M88 56V134"/>`, gira: 28, centro: [90, 100]},
  lupa: {forma: 'M84 28A54 54 0 1 1 84 136A54 54 0 0 1 84 28ZM118 128L134 112L176 152Q182 160 174 168Q166 176 158 168Z', cara: C.violeta, canto: '#37288f',
    extra: `<circle cx="84" cy="82" r="38" fill="${C.cielo}"/><path d="M66 84L80 98L106 68" stroke-width="9"/>`, gira: -6},
  zanahoria: {forma: 'M100 62Q136 58 140 88Q142 124 102 178Q98 184 94 178Q56 124 60 88Q64 58 100 62Z', cara: C.brasa, canto: '#b53200',
    extra: `<path fill="${C.menta}" d="M98 66Q70 52 64 24Q84 24 94 40Q94 20 104 12Q114 22 110 42Q122 28 140 30Q134 56 104 66Z"/><path d="M62 96H84M138 104H116M72 124H92M122 136H108M92 156H102"/>`, gira: 20},
  llave: {forma: 'M64 46A38 38 0 1 1 64 122A38 38 0 0 1 64 46ZM98 72H176Q182 72 182 78V112H162V98H150V108H132V96H98Z', cara: C.menta, canto: '#1f9c63',
    extra: `<circle cx="58" cy="84" r="13" fill="${C.blanco}"/><path d="M104 84H168"/>`, gira: -24},
  globo: {forma: 'M54 36H146Q172 36 172 62V104Q172 130 146 130H104L70 164V130H54Q28 130 28 104V62Q28 36 54 36Z', cara: C.blanco, canto: C.gris,
    extra: `<path d="M82 74Q84 56 101 56Q119 57 118 74Q117 86 100 89V98" stroke-width="10"/><circle cx="100" cy="113" r="5" fill="${C.negro}"/>`, gira: -6},
  cuaderno: {forma: 'M50 34H150Q160 34 160 44V150Q160 160 150 160H50Q40 160 40 150V44Q40 34 50 34Z', cara: C.lavanda, canto: '#b98ade',
    extra: `<path fill="${C.blanco}" d="M64 58H140V104H64Z"/><path d="M76 74H128M76 88H112"/><path d="M34 54H52M34 78H52M34 102H52M34 126H52" stroke-width="7"/>`, gira: 9},
  escudo: {forma: 'M100 22L160 44V92Q160 144 100 174Q40 144 40 92V44Z', cara: C.menta, canto: '#1f9c63',
    extra: `<path fill="${C.blanco}" d="M100 42L142 57V93Q142 130 100 153Q58 130 58 93V57Z"/><path d="M78 97L95 114L124 78" stroke-width="10"/>`, gira: -6},
  firma: {forma: 'M52 24H118L152 58V160Q152 170 142 170H52Q42 170 42 160V34Q42 24 52 24Z', cara: C.blanco, canto: C.gris,
    extra: `<path fill="${C.lavanda}" d="M118 24V58H152Z"/><path d="M62 54H98M62 76H130M62 96H118"/><path d="M60 142Q72 108 80 122Q86 136 74 146Q92 126 100 130Q102 144 112 136Q122 128 134 138" stroke="${C.violeta}" stroke-width="7"/>`, gira: 7},
  bandera: {forma: 'M48 26Q48 20 55 20Q62 20 62 26V32H168L146 68L168 104H62V172H48Z', cara: C.sol, canto: '#e0a800',
    extra: `<path fill="${C.blanco}" d="M48 26Q48 20 55 20Q62 20 62 26V172H48Z"/><path d="M104 48V72" stroke-width="11"/><circle cx="104" cy="89" r="4" fill="${C.negro}"/>`, gira: 6},
  sobre: {forma: 'M36 44H164Q174 44 174 54V138Q174 148 164 148H36Q26 148 26 138V54Q26 44 36 44Z', cara: C.blanco, canto: C.gris,
    extra: `<path d="M30 144L80 98M170 144L120 98"/><path fill="${C.sol}" d="M29 47Q32 44 36 44H164Q168 44 171 47L108 104Q100 111 92 104Z"/><circle cx="100" cy="104" r="15" fill="${C.brasa}"/>`, gira: -7},
  robot: {forma: 'M94 48V30H106V48H138Q158 48 158 68V78H172V114H158V128Q158 148 138 148H62Q42 148 42 128V114H28V78H42V68Q42 48 62 48Z', cara: C.azul, canto: '#1b66b8',
    extra: `<circle cx="100" cy="26" r="11" fill="${C.brasa}"/><path d="M42 78V114M158 78V114"/><rect x="58" y="66" width="84" height="64" rx="16" fill="${C.blanco}"/><circle cx="82" cy="90" r="6" fill="${C.negro}"/><circle cx="118" cy="90" r="6" fill="${C.negro}"/><path d="M84 110Q100 122 116 110"/>`, gira: 6},
  'medalla-maestro': {medalla: C.azul, canto: '#1b66b8', cinta: C.sol, icono: `<path fill="${C.blanco}" d="M100 54L140 72L100 90L60 72Z"/><path fill="${C.blanco}" d="M76 80V98Q100 112 124 98V80L100 90Z"/><path d="M136 74V98"/>`},
  'medalla-fuente': {medalla: C.menta, canto: '#1f9c63', cinta: C.violeta, icono: `<path fill="${C.blanco}" d="M74 50H114L128 64V112H74Z"/><path d="M114 50V64H128M86 82L96 92L115 72"/>`},
  'medalla-sin-ia': {medalla: C.lavanda, canto: '#b98ade', cinta: C.brasa, icono: `<path fill="${C.sol}" d="M116 50L130 64L90 104L70 110L76 90Z"/><path d="M106 60L120 74M76 90L90 104"/>`}
};
for (const [nombre, s] of Object.entries(S)) {
  let dentro;
  const grosor = 15, paso = [-.55, 1];
  const extruye = (id, canto) => {
    let n = '', c = '';
    for (let i = 0; i <= grosor; i++) n += `<use href="#${id}" x="${(paso[0]*i).toFixed(1)}" y="${i*paso[1]}"/>`;
    for (let i = 1; i < grosor; i++) c += `<use href="#${id}" x="${(paso[0]*i).toFixed(1)}" y="${i*paso[1]}"/>`;
    return `<g fill="#000" stroke="#000" stroke-width="5">${n}</g><g fill="${canto}" stroke="none">${c}</g>`;
  };
  if (s.medalla) {
    dentro = `<defs><circle id="d" cx="100" cy="82" r="58"/></defs>
<path fill="${s.cinta}" d="M66 118L48 184L74 172L92 190L104 132ZM134 118L152 184L126 172L108 190L96 132Z"/>
${extruye('d', s.canto)}<use href="#d" fill="${s.medalla}"/><circle cx="100" cy="82" r="47" fill="none" stroke-width="3"/>${s.icono}`;
  } else {
    const [cx, cy] = s.centro || [100, 100];
    dentro = `<defs><path id="d" fill-rule="evenodd" d="${s.forma}"/></defs><g transform="rotate(${s.gira} ${cx} ${cy})">
${extruye('d', s.canto)}<use href="#d" fill="${s.cara}"/>${s.extra}</g>`;
  }
  writeFileSync(resolve(destino, nombre + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -6 220 216" fill="none" stroke="#000" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">\n${dentro}\n</svg>\n`);
}
console.log(Object.keys(S).length + ' stickers en assets/stickers');
