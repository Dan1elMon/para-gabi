# Siempre tú, Gabi

Galería romántica con las 137 fotos de `imgs`, ordenadas por la fecha de sus nombres. Funciona sin instalar dependencias: abre `index.html` o haz doble clic en `abrir-gabi.bat`.

- Presentación automática, animaciones suaves y ocho mensajes.
- Flechas, pausa, gestos en móvil y selección de cualquier foto con el contador.
- Carta dedicada a Gabi.
- Adaptación a móviles y respeto a la preferencia de reducir movimiento.

## Canción

La canción está incorporada mediante el archivo local `rcp.mp3`. Empieza automáticamente al pulsar **Volver a vivirnos** y se repite mientras se ven las fotos. En **Nuestra canción** puedes pausarla, reanudarla y ajustar el volumen. El navegador requiere ese primer clic para iniciar el sonido. Incluye `rcp.mp3` al copiar o compartir el proyecto completo.

## Vista local con servidor

También puedes ejecutar `python -m http.server 8765 --bind 127.0.0.1` en esta carpeta y visitar http://localhost:8765. Para compartir la web en otro equipo hay que copiar el proyecto completo, incluida la carpeta `imgs`.

## Publicación con GitHub Actions y GitHub Pages

El flujo `.github/workflows/pages.yml` valida las 137 fotos y la canción, prepara `_site` y publica ese directorio. Se ejecuta al subir cambios a `main` o manualmente desde Actions. Los ZIP de descarga se excluyen del repositorio y del sitio.

1. Sube el proyecto completo a un repositorio de GitHub, incluyendo `imgs`, `rcp.mp3`, `scripts` y `.github`.
2. En el repositorio, abre **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Ejecuta **Actions → Publicar la galería de Gabi → Run workflow**, o sube un cambio a `main`.
4. Cuando termine el despliegue, abre el enlace del entorno **github-pages** y compártelo con Gabi.

La web publicada estará disponible en internet. `noindex` y `robots.txt` solicitan a los buscadores no indexarla, pero no restringen el acceso a las fotos ni a la canción.

Para validar la publicación localmente: `python scripts/build_site.py`.
