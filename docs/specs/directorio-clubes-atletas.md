# Directorio público: clubes, atletas y entrenadores (conexión web ↔ fena-api)

Estado: **propuesta**, pendiente de decisión. La parte visual de la web ya
existe con datos de ejemplo (`app/data/clubes.json`); la API todavía no expone
estos datos.

## Objetivo

Que la web pública muestre, desde fena-api:

- la lista de clubes;
- los atletas (nadadores) y entrenadores de cada club, paginados;
- más adelante, la verificación pública de licencias.

Sin exponer datos personales que no deban ser públicos y sin abrir la API a
que cualquiera la consulte o la raspe.

## Lo que fena-api ya tiene y se reutiliza

- **Tokens de cliente OAuth** (`client_credentials`, JWT con `typ=client` y
  `cid`): `oauth_clients` con nombre, secreto con hash y `revoked`.
- **Canal público de denuncias** (`/api/v1/public/...`): rutas sin login con
  `PublicRateLimit` por IP y `BodyLimit`. Es el modelo para la verificación de
  licencias.
- **RBAC y auditoría** para los usuarios del dashboard.

## Diseño propuesto

### 1. Solo servidor a servidor

```
navegador ──► fena-web (servidor Nuxt/Nitro, Dokploy) ──► fena-api
                   │ token de cliente "fena-web"           (red interna)
                   └─ caché de respuestas (minutos)
```

- La web nunca llama a la API desde el navegador para estos datos. Las rutas
  de servidor de Nuxt (`server/api/directorio/...`) piden un token de cliente
  con su propio `client_id`/`client_secret` (variables de entorno del
  servidor, nunca `NUXT_PUBLIC_*`), consultan la API y cachean el resultado
  (`defineCachedEventHandler`, unos minutos).
- En Dokploy, fena-web llega a la API por la red interna de Docker. Lo ideal es
  que el proxy **no** publique hacia internet las rutas del directorio: así ni
  siquiera se pueden raspar desde fuera.
- Netlify (solo demo): las páginas se prerenderizan en el build con los datos
  de ese momento, o siguen con los datos de ejemplo.

### 2. Endpoints propios, de solo lectura y con lista blanca de campos

Grupo nuevo, separado del dashboard, por ejemplo:

| Método y ruta | Devuelve |
|---|---|
| `GET /api/v1/directory/clubs?page=&limit=&province=&q=` | Clubes de la federación (`q` busca por nombre: son organizaciones, no personas) |
| `GET /api/v1/directory/clubs/:id` | Un club (cabecera de su página) |
| `GET /api/v1/directory/clubs/:id/swimmers?page=&limit=&gender=&category=` | Nadadores del club |
| `GET /api/v1/directory/clubs/:id/trainers?page=&limit=` | Entrenadores del club |

Reglas:

- **DTOs nuevos**, nunca los del dashboard. Una prueba falla si la respuesta
  trae un campo que no esté en la lista blanca.
- **Campos permitidos:**
  - club: `id`, `name`, `city`, `province`, `disciplines`, conteos
    (`swimmers`, `trainers`, licencias vigentes) y `logo` (URL pública o
    prefirmada de vida corta);
  - nadador: `id`, nombre para mostrar, `category` (grupo de edad, **no** la
    fecha de nacimiento), `discipline`, estado de licencia (`vigente` /
    `en_tramite`);
  - entrenador: nombre, categoría de entrenador y disciplina.
- **Nunca:** cédula o pasaporte, fecha de nacimiento, correo, teléfono,
  celular, dirección, documentos ni fotos sin consentimiento.
  `internal/person/domain/person` tiene todos esos campos: la proyección los
  descarta en la consulta, no en el handler.
- **Paginación obligatoria** con `limit` máximo fijo (por ejemplo 48) y orden
  estable (apellido, nombre, id). Solo filtros por id o catálogo, sin búsqueda
  libre (la búsqueda por nombre la hace la web sobre la página o se agrega
  después con límites propios).
- Respuestas con `Cache-Control` y `ETag` para que la caché de la web valide
  barato.

### 3. Alcances (scopes) por cliente

Hoy cualquier token de cliente sirve en toda ruta que acepte clientes. Falta:

- columna `scopes` en `oauth_clients` (por ejemplo `directory:read`,
  `licenses:verify`), copiada al token como claim `scope`;
- middleware `RequireScope("directory:read")` en el grupo del directorio;
- el cliente atado a una compañía (FENA): solo lee los datos de esa compañía.

Cada consumidor nuevo (una asociación, una app) recibe su propio cliente con
sus propios alcances y se le revoca sin tocar a los demás.

### 4. Datos de menores (LOPDP)

Muchos nadadores son menores. La Ley Orgánica de Protección de Datos
Personales del Ecuador exige el consentimiento de sus representantes legales.

- Marca de **perfil público** por persona, **apagada por defecto**. Sin ella,
  la persona no aparece en el directorio o aparece con nombre abreviado
  (por ejemplo "María F.").
- Fotos de menores: nunca sin ese consentimiento.
- **A confirmar con FENA** (área legal) antes de publicar.

### 5. Prerrequisito: IP real detrás del proxy

`PublicRateLimit` toma la IP de `X-Forwarded-For` porque la API no configura
un `IPExtractor` para su proxy de confianza: cualquiera puede falsificar esa
cabecera y saltarse el límite. Antes de abrir cualquier endpoint nuevo:

- `IPExtractor` configurable con los rangos del proxy de Dokploy (porter-api
  ya lo resolvió así);
- límite también **por cliente** (`cid`), no solo por IP.

## Licencias

Son dos casos distintos:

1. **Verificación pública** (QR en el carnet → página de la web que dice si
   la licencia está vigente):
   - `GET /api/v1/public/licenses/:code` con un código **no adivinable**
     (como el seguimiento de denuncias) y `PublicRateLimit`;
   - devuelve solo nombre para mostrar, club, disciplina, vigencia y estado;
   - nunca un listado.
2. **Trámite o pago de licencias por los clubes**: no es una conexión de
   cliente. Son **usuarios con rol de club** (login y permisos, como el
   dashboard). Si hay pagos, el webhook del proveedor llega con firma
   verificada.

## Orden sugerido

1. `IPExtractor` y límite por cliente en la API.
2. Alcances en los clientes OAuth.
3. Endpoints del directorio con sus DTOs y pruebas de lista blanca.
4. Rutas de servidor en Nuxt con caché; `app/data/clubes.json` deja de usarse.
5. Verificación de licencias cuando exista el módulo de licencias.

## Parte visual ya hecha en la web (datos de ejemplo)

- `/atletas`: pestañas **Selección Nacional** (lo que ya existía) y **Clubes**
  (`components/atletas/AtletasTabs.vue`). Cada pestaña es una página, así se
  comparte el enlace y funciona Atrás; las tres páginas comparten el banner.
- `/atletas/clubes`: buscador por nombre y tarjetas paginadas de 12
  (`ClubesList.vue`, `layout/AppPagination.vue`).
- `/atletas/clubes/[slug]`: cabecera del club con sus cifras y sus nadadores
  paginados de 12, con filtros de género y categoría (`ClubAthletes.vue`).
- `/atletas/clubes/[slug]/[atleta]`: ficha genérica de cada nadador, con la
  misma maqueta del perfil de la Selección (`AtletasProfile.vue`): club,
  categoría, rama y disciplina, y debajo sus **resultados en competencias**
  (`AtletaResultados.vue`): resumen (pruebas, medallas, mejor puesto) e
  histórico de todas sus pruebas, de la más reciente a la más antigua,
  paginado de 10. Cada fila dice en qué competencia fue (con enlace a sus
  resultados completos), la fecha y la piscina, con puesto, tiempo o estado
  (descalificado, no se presentó). Si nadó la misma prueba más de una vez, su
  mejor tiempo lleva la marca "Mejor tiempo".
- Datos: `app/data/clubes.json`, generado por `scripts/clubes-from-results.py`
  desde los resultados ya publicados de la V Copa Delfines Swim Club 2026
  (30 clubes, 322 nadadores). Solo nombre, género y categoría; ni edad ni
  datos de contacto. Los nadadores sin club y los invitados individuales
  quedan fuera. Los resultados de cada nadador van aparte, en
  `app/data/clubes-resultados.json`, para que solo los cargue su ficha.
- Entrenadores: aún sin vista; no hay datos de ejemplo.
- Las páginas de cada club y de cada nadador se prerenderizan desde `nuxt.config.ts`
  (`nitro.prerender.routes`): al conectar la API, esa lista sale de la API en
  el build o las páginas pasan a renderizarse en el servidor (Dokploy).

## Contrato que espera la web

Al conectar la API, las rutas de servidor de Nuxt deben devolver la misma forma
que `app/data/clubes.json`, con la paginación resuelta en la API:

```js
// club (listado y cabecera)
{ slug, name, short, categories: ["13-14", "15-17", "18 y más"], swimmers: 41, women: 14, men: 27 }
// nadador (por club, paginado)
{ id, name, gender: "F" | "M", category: "13-14", license?: "vigente" | "en_tramite" }
// página
{ items: [...], page: 1, limit: 12, total: 41 }
// ficha del nadador: lo anterior más sus resultados públicos
{ ...nadador, club: { slug, name }, results: [
  { meet: { slug, title }, date: "2026-05-27", event: "200 m Combinado Individual",
    course: "25m", place: 1, time: "2:04.96", status?: "DQ" | "NS" }
] }
```

Endpoints correspondientes: `GET /api/v1/directory/clubs/:id/swimmers/:swimmerId`
y su histórico paginado `GET .../swimmers/:swimmerId/results?page=&limit=`,
con la misma lista blanca de campos. Los resultados son públicos (ya salen en
las actas), pero tampoco llevan edad ni fecha de nacimiento.

- `slug` es para URLs legibles; con la API puede ser el id del club o un slug
  que la API guarde.
- `short` (nombre corto, como en las actas) da las iniciales del avatar
  mientras no haya logos.
- `license` es opcional: si viene, la tarjeta muestra "Licencia vigente" o
  "Licencia en trámite".
