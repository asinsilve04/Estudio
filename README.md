# Estudio

Herramientas de diseño gráfico en castellano, gratuitas y de código abierto.

**Úsalo en la web:** https://asinsilve04.github.io/Estudio/
**Descarga la app de escritorio:** pestaña [Releases](../../releases) de este repositorio.

## Qué incluye

### Cromateca: colores
- **3.100 colores con nombre en castellano**, ordenables por gama, nombre, código y luminosidad, con HEX, RGB, CMYK, HSL y HSB.
- **Paletas:** guarda las tuyas y expórtalas en PNG, SVG o PDF (con varios modelos y formatos), CSS, JSON, Adobe ASE, Procreate y GIMP.
- **Pantone:** importa tus propias librerías `.acb` para ver la equivalencia más cercana (no se incluye ningún dato de Pantone).
- **Telas:** 13 tejidos con fotos reales teñidas de tu color (lino, terciopelo, lana, polipiel…). Vista plana que encaja sin cortes al repetirla y vista drapeado con pliegues. Descarga en PNG o ficha de muestrario en PDF. Además: combinar varias telas, carta de colores de una tela, color desde la foto de una tela real y simulación de la luz de la habitación. Para añadir telas nuevas, mira `texturas/texturas.json`.
- **Herramientas:** generador de paletas, rueda de armonías, degradados, contraste y accesibilidad, daltonismo, simulación de papel, mezclador de pinturas, paleta desde una foto (también pegándola con Ctrl+V), maquetas, mockups, interiorismo, editor para redes, guía de marca, kit para clientes y más.

### Iconoteca: iconos
- **2.181 iconos de línea** con buscador en castellano y por categorías.
- Cambia el color (también con tus paletas de Cromateca) y el grosor, y descárgalos en SVG o PNG, de uno en uno o en un `.zip`.

### Cuenta en la nube (versión web)
Inicia sesión con Google para sincronizar tus paletas, proyectos, favoritos, notas, librerías Pantone y ajustes entre dispositivos. Sin cuenta, todo se guarda en tu navegador. Ver la [política de privacidad](privacidad.html).

## Instalar

| Sistema | Archivo | Notas |
|---|---|---|
| Windows | `.msi` o `-setup.exe` | Si aparece «Windows protegió tu PC», pulsa «Más información» → «Ejecutar de todas formas». |
| macOS | `.dmg` | La primera vez, ábrela con clic derecho → «Abrir». |
| Linux | `.AppImage` o `.deb` | |

También puedes instalarla desde el navegador: abre la web en Chrome o Edge y pulsa el icono de instalar de la barra de direcciones.

En la app de escritorio también puedes iniciar sesión: se abre tu navegador para elegir tu cuenta de Google y la app recibe la sesión cifrada, así tienes los mismos datos en la web y en el escritorio. Iconoteca necesita conexión a internet la primera vez para cargar los iconos.

## Cómo está hecho

- Páginas HTML, CSS y JavaScript sin dependencias ni paso de compilación: se pueden abrir y modificar directamente.
- La app de escritorio usa [Tauri](https://tauri.app) y se compila automáticamente con GitHub Actions (`.github/workflows/escritorio.yml`).
- La cuenta en la nube usa Firebase (Authentication y Firestore). Las reglas de seguridad están en `firestore.rules`.

### Publicar una versión nueva de la app de escritorio
1. Sube la versión en `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` y `package.json` (por ejemplo `1.3.0`) y escribe las novedades en `NOVEDADES.md` (es el texto que verá la gente en el aviso de actualización).
2. En GitHub: **Actions → App de escritorio → Run workflow**.
3. Cuando termine (unos 15 minutos), en **Releases** aparece un borrador con los instaladores: revísalo y pulsa **Publish release**.
4. Las apps instaladas (desde la 1.1.0) avisan solas de la versión nueva y se actualizan con un clic. Las actualizaciones van firmadas: la clave privada está en el secreto `TAURI_SIGNING_PRIVATE_KEY` del repositorio.

## Créditos y licencias

- Código de Estudio: [licencia MIT](LICENSE).
- Iconos: [Lucide](https://lucide.dev), licencia ISC.
- Texturas planas de tejido (`texturas/*-plana.jpg` y `*-mini.jpg`): [Poly Haven](https://polyhaven.com), licencia CC0.
- Fotos de drapeado (`texturas/*-drapeado.jpg`): creadas para Estudio, misma licencia que el proyecto.
- Tipografía: [Montserrat](https://fonts.google.com/specimen/Montserrat), SIL Open Font License.
- Pantone® es una marca de Pantone LLC. Estudio no incluye ni distribuye datos de Pantone: cada persona importa sus propias librerías.
