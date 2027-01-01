/* MATERIAS DE BID-M
   Para cambiar el estado de una materia, edita solo esta lista.
   estado   «Disponible», «En proceso» o «Próximamente»
   color    brasa, azul, menta, lavanda, sol o violeta (los colores de css/variables.css)
   sticker  nombre de un archivo de assets/stickers, sin .svg
   enlace   opcional. Ponlo cuando la materia esté «Disponible» y ya tenga su página.
*/
window.MATERIAS = [
  { nombre: 'Matemáticas', estado: 'En proceso',   color: 'brasa',   sticker: 'escuadra' },
  { nombre: 'Física',      estado: 'En proceso',   color: 'azul',    sticker: 'iman' },
  { nombre: 'Química',     estado: 'Próximamente', color: 'menta',   sticker: 'matraz' },
  { nombre: 'Biología',    estado: 'Próximamente', color: 'lavanda', sticker: 'hoja' },
  { nombre: 'Electrónica', estado: 'Próximamente', color: 'sol',     sticker: 'chip' },
  { nombre: 'Historia',    estado: 'Próximamente', color: 'violeta', sticker: 'piramide' }
];
