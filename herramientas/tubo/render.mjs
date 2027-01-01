// Vuelve a dibujar el tubo. Uso: node herramientas/tubo/render.mjs [escena ...]
// Agrega --borrador para una prueba rápida en baja resolución.
// Necesita Chrome o Edge instalado. Guarda los WebP en assets/tubo/.
import {spawn} from 'node:child_process';
import {existsSync, mkdirSync, writeFileSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
const aqui = dirname(fileURLToPath(import.meta.url)), destino = resolve(aqui, '../../assets/tubo');
const navegador = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(r => r && existsSync(r));
if (!navegador) throw new Error('No encontré Chrome ni Edge. Indica la ruta en CHROME_PATH.');
const args = process.argv.slice(2), borrador = args.includes('--borrador'), pedidas = args.filter(a => !a.startsWith('--'));
const escenas = pedidas.length ? pedidas : ['portada', 'celular', 'final', 'celular-final'];
mkdirSync(destino, {recursive: true});
await Promise.all(escenas.map(nombre => new Promise((listo, falla) => {
  const perfil = mkdtempSync(join(tmpdir(), 'bidm-tubo-'));
  const url = pathToFileURL(join(aqui, 'tubo.html')).href + '?escena=' + nombre + (borrador ? '&escala=0.6' : '');
  const p = spawn(navegador, ['--headless=new', '--enable-unsafe-swiftshader', '--no-first-run', '--user-data-dir=' + perfil, '--dump-dom', url]);
  let texto = ''; p.stdout.on('data', d => texto += d);
  p.on('error', falla);
  p.on('close', () => {
    try { rmSync(perfil, {recursive: true, force: true, maxRetries: 5, retryDelay: 200}); } catch {}
    const error = texto.match(/<pre id="salida">(ERROR [^<]*)/); if (error) return falla(new Error(nombre + ' ' + error[1]));
    const hallados = [...texto.matchAll(/^([\w-]+)\|data:image\/webp;base64,([A-Za-z0-9+/=]+)/gm)];
    if (!hallados.length) return falla(new Error(nombre + ' no produjo imágenes'));
    for (const [, archivo, datos] of hallados) { const b = Buffer.from(datos, 'base64'); writeFileSync(join(destino, archivo + '.webp'), b); console.log(archivo + '.webp', Math.round(b.length / 1024) + ' KB'); }
    listo();
  });
})));
