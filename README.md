# Portafolio Web 3D

**Sitio en producción:** <https://portafolio-web3d.vercel.app>

Portafolio personal en 3D: una plaza de piedra con seis piezas (proyectos,
trayectoria, habilidades y contacto). Una esfera con física real recorre la
plaza y viaja a islas flotantes donde se presenta cada pieza. Construido con
React 19, Vite, React Three Fiber, drei y Rapier.

## Características

- Física real (Rapier): la esfera rueda con impulsos, salta y choca. Las islas
  existen siempre en el mundo físico y el teletransporte se aplica dentro del
  frame de física, así que la esfera nunca se pierde al cruzar un portal.
- Estética cálida y sobria: paleta de piedra, hierba seca y bronce, cielo de
  tarde, árboles procedurales instanciados (sin modelos pesados).
- Interfaz mínima: ubicación, cuatro botones con icono, una sola indicación
  contextual y una ficha tipo museo para cada pieza.
- Música ambiental generativa (Web Audio) con un único `AudioContext`.
- Dos modos de cámara: libre (girar con el ratón siguiendo a la esfera) y
  seguimiento.
- Calidad adaptativa: si el equipo no mantiene la tasa de cuadros, baja sola.
- **Versión en texto** de todo el contenido, accesible por teclado y lectores
  de pantalla, disponible aunque falle WebGL.
- Controles táctiles (flechas + saltar), respeto por `prefers-reduced-motion`
  y textos en español.

## Requisitos

- Node.js 22.12 o superior (probado con 26).
- npm 10 o superior.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build    # genera dist/
npm run preview  # sirve dist/ localmente
```

## Estructura

```
src/
  App.jsx                  Layout, detección de WebGL, versión en texto y táctil
  theme.js                 Paleta y tipografía
  data/pillars.js          Contenido (escena 3D + versión en texto)
  state/store.js           Estado global mínimo (useSyncExternalStore)
  state/actions.js         Entrar / salir de islas, sonido
  audio/engine.js          Música ambiental y efectos (Web Audio)
  hooks/useMediaQuery.js   Puntero táctil y tamaño de pantalla
  lib/inputState.js        Entrada táctil compartida con la física
  lib/motion.js            prefers-reduced-motion para la escena
  ui/Overlay.jsx           Portada, HUD, ficha, ayuda y atajos de teclado
  components/
    SceneCanvas.jsx        Canvas (carga diferida)
    Experience.jsx         Escena: cielo, luces, cámara, física
    Player.jsx             Esfera jugable
    CameraRig.jsx          Cámara libre / seguimiento
    Floor.jsx              Plaza, muro, árboles y escultura
    InfoPillar.jsx         Pedestal de cada pieza
    Island.jsx / Portal.jsx Islas flotantes y arco de regreso
    ProjectList.jsx        Alternativa 100 % HTML a la escena
    TouchControls.jsx      Controles para pantallas táctiles
```

## Controles

| Tecla | Acción |
| --- | --- |
| W A S D / flechas | Mover la esfera |
| Shift | Correr |
| Espacio | Saltar |
| E / Enter | Visitar la pieza cercana |
| Esc | Volver a la plaza |
| C · M · P · Q | Cámara · Sonido · Pausa · Calidad |
| T · H | Versión en texto · Ayuda |

## Accesibilidad

- El canvas está oculto a tecnologías de asistencia (`aria-hidden`) para evitar
  información duplicada; el contenido real vive en `ProjectList`, que siempre
  está en el DOM.
- Navegación completa por teclado con foco visible y enlace "Saltar al
  contenido".
- Botones con `aria-label` y `aria-pressed`, diálogo de ayuda modal y paneles
  que se cierran con `Escape`.
- Movimiento reducido: se detienen las animaciones decorativas de la escena y
  de la interfaz cuando el sistema operativo lo solicita.

Nota: `eslint-plugin-jsx-a11y` aún no admite ESLint 10, así que las reglas de
accesibilidad se validan con Lighthouse y revisión manual. Cuando el plugin
publique compatibilidad con ESLint 10, conviene añadirlo a `eslint.config.js`.

## Despliegue en Vercel

1. Instala Git si aún no lo tienes: `winget install --id Git.Git -e`.
2. Sube el proyecto al repositorio `Juanpa0108/Dise-oweb3D`.
3. En <https://vercel.com/new> importa el repositorio y configura:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Root Directory:** `portafolio-web3d` (solo si el repo tiene el proyecto
     dentro de esa carpeta; si `package.json` está en la raíz, déjalo vacío)
   - **Node.js Version:** 22.x
4. Cada push a la rama conectada publica automáticamente; las demás ramas
   generan *preview deployments*.

No se necesitan variables de entorno ni reglas de reescritura (es una sola ruta).

### Alternativa sin Git

```bash
npm run build
```

y arrastra la carpeta `dist` a <https://app.netlify.com/drop>.
