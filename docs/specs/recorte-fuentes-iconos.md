# Recorte de las fuentes de íconos (Font Awesome e icomoon)

Estado: **pendiente**, para cuando la web esté terminada y ya no se agreguen
íconos. Hasta entonces las fuentes y su CSS van completos, para poder usar
cualquier ícono sin tocar nada.

## Por qué

Las fuentes de íconos traen miles de glifos y la web usa poco más de cien.
Es el mayor peso que queda en las fuentes:

| Archivo (`public/assets/fonts/`) | Peso | Uso |
|---|---|---|
| `fa-light-300.woff2` | 157 KB | 1 ícono (`fal fa-envelope`, `AppHeader.vue`) |
| `fa-regular-400.woff2` | 145 KB | `far` |
| `fa-solid-900.woff2` | 117 KB | `fas` / `fa` (la mayoría) |
| `fa-brands-400.woff2` | 75 KB | `fab` (redes sociales) |
| `icomoon.woff` | 72 KB | clases `flaticon-*` / `icon-*` |

Más `font-awesome-all.css` (98 KB sin comprimir), que define unas 2000 clases
de íconos (`.fa-xxx:before`).

Recortado, cada fuente queda en unos pocos KB y el CSS de íconos en ~7 KB.
El navegador solo descarga la fuente de un estilo si la página la usa, así
que el ahorro real depende de la página (en la home se descargan solid,
regular y brands).

## Medición de referencia (19-12-2026)

- Estilos usados en el código: `fas` 358, `far` 55, `fab` 8, `fa` 5, `fal` 1.
- 126 caracteres distintos en el CSS (`content: "\fxxx"` de Font Awesome y
  `"\e9xx"` de icomoon), entre clases de íconos y reglas de la plantilla que
  dibujan el ícono con un pseudo-elemento (flechas, checks, viñetas).

Hay que volver a medir al hacerlo: la lista cambia con cada ícono nuevo.

## Pasos

1. **Lista de íconos**: tomar los `content: "\…"` que quedan en todo el CSS
   (`app/assets/css/*.css` y `app/assets/main.css`) después de purgar las
   clases `.fa-*` / `.flaticon-*` que no aparecen en el código. Ojo con los
   íconos que vienen de datos (`app/data`, `app/constants`, por ejemplo
   `icon: "fas fa-swimmer"`): también cuentan.
2. **`fal`**: cambiar el único `fal fa-envelope` por `far fa-envelope` y
   quitar la fuente light (157 KB) y su `@font-face`.
3. **Recortar** cada fuente a esa lista con fontTools (`pyftsubset`, salida
   `woff2`):

   ```sh
   pyftsubset fa-solid-900.woff2 --unicodes="U+F001,U+F002,…" \
     --flavor=woff2 --layout-features='*' --output-file=fa-solid-900.woff2
   ```

   Lo mismo con regular, brands e icomoon (de `icomoon.ttf`).
4. **Solo woff2**: dejar en cada `@font-face` únicamente el `woff2` y borrar
   los `.woff`, `.eot`, `.ttf` y `.svg` (todos los navegadores actuales leen
   woff2).
5. **Nombre nuevo** a los archivos recortados (ej. `fa-solid-900.v2.woff2`):
   `/assets/fonts` tiene caché de 30 días y, con el mismo nombre, quien ya
   visitó la web seguiría usando la fuente completa o vería íconos vacíos.

## Cómo comprobarlo

- Capturas antes/después de todas las páginas, en escritorio y móvil, más
  los estados con íconos que no se ven al cargar: menú móvil abierto, panel
  lateral, desplegables del menú, acordeones de preguntas frecuentes,
  formularios de denuncias, filtros del calendario y de récords.
- Buscar cuadros vacíos (glifo que falta) en esas capturas.

## Después del recorte

Un ícono nuevo que no esté en la lista sale como un cuadro vacío. Para
agregarlo: sumar su código a la lista y volver a recortar desde las fuentes
completas (guardar los originales fuera de `public/`, por ejemplo en
`scripts/fuentes-iconos/`).

## A confirmar

- La plantilla trae **Font Awesome 5 Pro**, que es de pago. Confirmar que la
  licencia cubre su uso en la web de la federación; si no, pasar a la versión
  gratuita (Font Awesome Free), revisando que los íconos usados existan ahí.
