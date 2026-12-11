// Fuente única de verdad: alimenta la escena 3D y la versión en texto (ProjectList).
// TODO: reemplaza `repoUrl` por la URL real de cada proyecto y los datos de contacto.
const DEFAULT_REPO = 'https://github.com/Juanpa0108/Dise-oweb3D';

const PILLAR_DATA = [
  {
    id: 'robots',
    number: '01',
    tag: 'Proyecto · Three.js',
    title: 'Simulador de Robótica',
    color: '#7f93a6',
    description:
      'Entorno interactivo de cinemática inversa donde cada articulación del brazo responde en tiempo real a los controles del usuario.',
    highlights: [
      'Modelado y animación procedural de un brazo de 6 ejes',
      'Panel de control con sliders y trayectorias guardadas',
      'Visualización de vectores de fuerza y colisiones',
    ],
    linkLabel: 'Ver repositorio',
    repoUrl: DEFAULT_REPO,
  },
  {
    id: 'videojuego',
    number: '02',
    tag: 'Proyecto · Rapier + R3F',
    title: 'Videojuego Web 3D',
    color: '#b8765c',
    description:
      'Juego de carreras y obstáculos con una bola física, retos temporizados y una cámara que alterna entre seguimiento y órbita libre.',
    highlights: [
      'Física rígida con detección de contactos y rebotes',
      'Sistema de checkpoints, cronómetro y ranking local',
      'Materiales PBR, sombras dinámicas y cielo procedural',
    ],
    linkLabel: 'Ver repositorio',
    repoUrl: DEFAULT_REPO,
  },
  {
    id: 'cv',
    number: '03',
    tag: 'Hoja de vida',
    title: 'Trayectoria y experiencia',
    color: '#9483a3',
    description:
      'Resumen profesional de los últimos años trabajando en desarrollo web, gráficos 3D y experiencias interactivas en tiempo real.',
    highlights: [
      'Desarrollo Frontend con React, Vue y TypeScript',
      'Implementación de escenas WebGL con Three.js y R3F',
      'Integración de APIs, autenticación y despliegue en la nube',
    ],
    linkLabel: 'Descargar PDF',
    repoUrl: DEFAULT_REPO,
  },
  {
    id: 'contacto',
    number: '04',
    tag: 'Contacto',
    title: 'Hablemos',
    color: '#8c9c7c',
    description:
      'Tienes un proyecto en mente, una idea rara o simplemente quieres saludar: estos son mis canales directos, respondo rápido.',
    highlights: [
      'Correo: hola@tu-dominio.com',
      'Teléfono / WhatsApp: +34 600 000 000',
      'GitHub: github.com/tu-usuario · LinkedIn: /in/tu-usuario',
    ],
    linkLabel: 'Enviar correo',
    repoUrl: 'mailto:hola@tu-dominio.com',
  },
  {
    id: 'habilidades',
    number: '05',
    tag: 'Habilidades',
    title: 'Stack y herramientas',
    color: '#c49a56',
    description:
      'Conjunto de tecnologías que uso a diario para llevar una idea desde el boceto hasta una experiencia 3D que corre en el navegador.',
    highlights: [
      'Frontend: React, Vue, Vite, TypeScript y CSS moderno',
      '3D: Three.js, React Three Fiber, Drei, Rapier y GLSL',
      'Backend y tooling: Node.js, PostgreSQL, Docker y Git',
    ],
    linkLabel: 'Ver perfiles',
    repoUrl: DEFAULT_REPO,
  },
  {
    id: 'sobre-mi',
    number: '06',
    tag: 'Sobre mí',
    title: 'Un poco de contexto',
    color: '#b98a82',
    description:
      'Me gusta convertir interfaces normales en lugares que se pueden explorar: combino diseño, código y física para que lo digital se sienta tangible.',
    highlights: [
      'Curiosidad constante por la interactividad y el detalle',
      'Trabajo en equipo con diseñadores, 3D artists y backend',
      'Siempre aprendiendo: shaders, WebGPU y accesibilidad',
    ],
    linkLabel: 'Ver más',
    repoUrl: DEFAULT_REPO,
  },
];

export const PILLAR_RING_RADIUS = 10.5;
const ISLAND_RING_RADIUS = 44;

export const PLAZA_SPAWN = { x: 0, y: 1.4, z: 6.5 };

export const pillars = PILLAR_DATA.map((pillar, index) => {
  // Desfase de 30°: el frente (+z) queda libre y la cámara inicial ve la plaza.
  const angle = (index / PILLAR_DATA.length) * Math.PI * 2 - Math.PI / 2 + Math.PI / 6;
  const x = Math.cos(angle) * PILLAR_RING_RADIUS;
  const z = Math.sin(angle) * PILLAR_RING_RADIUS;
  const ix = Math.cos(angle) * ISLAND_RING_RADIUS;
  const iz = Math.sin(angle) * ISLAND_RING_RADIUS;
  const iy = 19 + (index % 2) * 3;

  return {
    ...pillar,
    angle,
    position: [x, 0, z],
    islandPosition: [ix, iy, iz],
    // Las islas miran hacia la plaza: el portal queda del lado exterior.
    islandRotation: -angle - Math.PI / 2,
    islandSpawn: { x: ix - Math.cos(angle) * 2.4, y: iy + 1.4, z: iz - Math.sin(angle) * 2.4 },
    // Al volver, el jugador aparece delante del pilar, hacia el centro.
    plazaReturn: { x: x * 0.68, y: 1.4, z: z * 0.68 },
    // Cámara ladeada hacia fuera: mira a la plaza sin que la escultura central estorbe.
    plazaYaw: Math.PI / 2 - angle + 0.9,
  };
});

export const pillarById = Object.fromEntries(pillars.map((p) => [p.id, p]));
