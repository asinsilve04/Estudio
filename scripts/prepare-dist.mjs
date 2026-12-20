// Prepara la carpeta «dist» que se mete dentro de la app de escritorio:
// copia las páginas de la web y descarga la fuente Montserrat (licencia OFL)
// para que la app se vea bien también sin conexión.
import { rmSync, mkdirSync, cpSync, readdirSync, existsSync, writeFileSync } from 'node:fs';

const OUT = 'dist';
const WEB = /\.(html|js|css|png|svg|ico|webmanifest|json)$/i;
const SKIP = new Set(['package.json', 'package-lock.json', 'sw.js']);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${OUT}/fonts`, { recursive: true });

for (const f of readdirSync('.')) {
  if (WEB.test(f) && !SKIP.has(f)) cpSync(f, `${OUT}/${f}`);
}
if (existsSync('fonts')) cpSync('fonts', `${OUT}/fonts`, { recursive: true });
if (existsSync('datos')) cpSync('datos', `${OUT}/datos`, { recursive: true });
if (existsSync('texturas')) cpSync('texturas', `${OUT}/texturas`, { recursive: true });

const FONTS = {
  'Montserrat.woff2': 'https://fonts.gstatic.com/s/montserrat/v31/JTUSjIg1_i6t8kCHKm459Wlhyw.woff2',
  'Montserrat-Italic.woff2': 'https://fonts.gstatic.com/s/montserrat/v31/JTUQjIg1_i6t8kCHKm459WxRyS7m.woff2'
};
for (const [name, url] of Object.entries(FONTS)) {
  if (existsSync(`${OUT}/fonts/${name}`)) continue;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.status);
    writeFileSync(`${OUT}/fonts/${name}`, Buffer.from(await res.arrayBuffer()));
    console.log(`Fuente descargada: ${name}`);
  } catch (e) {
    console.warn(`No se pudo descargar ${name} (se usará la de internet): ${e.message}`);
  }
}
console.log('Carpeta dist lista:', readdirSync(OUT).join(', '));
