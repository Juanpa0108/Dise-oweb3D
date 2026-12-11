import { useEffect, useRef, useState } from 'react';
import { getState, setState, useStore } from '../state/store';
import { enterIsland, exitIsland, toggleMuted } from '../state/actions';
import { pillarById } from '../data/pillars';
import { audio } from '../audio/engine';
import * as Icon from './Icons';

const CONTROLS = [
  ['W A S D', 'Mover la esfera'],
  ['Shift', 'Correr'],
  ['Espacio', 'Saltar'],
  ['E', 'Visitar la pieza cercana'],
  ['Esc', 'Volver a la plaza'],
  ['Arrastrar', 'Girar la cámara'],
  ['C · M · P', 'Cámara · Sonido · Pausa'],
  ['T', 'Versión en texto'],
];

function Intro() {
  const ready = useStore((s) => s.ready);
  const started = useStore((s) => s.started);
  const buttonRef = useRef();

  useEffect(() => { if (ready) buttonRef.current?.focus(); }, [ready]);

  const begin = (e) => {
    e.currentTarget.blur();
    // El clic es el gesto que los navegadores exigen para reproducir audio.
    audio.setMuted(getState().muted);
    audio.start();
    setState({ started: true });
  };

  return (
    <section className={`intro ${started ? 'is-hidden' : ''}`} aria-hidden={started} aria-labelledby="intro-title">
      <div className="intro-card">
        <p className="eyebrow">Portafolio interactivo</p>
        <h1 id="intro-title" className="intro-title">Un recorrido<br />por mi trabajo</h1>
        <p className="intro-text">
          Seis piezas —proyectos, trayectoria y contacto— dispuestas alrededor de una plaza.
          Acércate a cada una para conocerla.
        </p>
        <dl className="intro-keys only-keys">
          <div><dt>W A S D</dt><dd>moverse</dd></div>
          <div><dt>Espacio</dt><dd>saltar</dd></div>
          <div><dt>E</dt><dd>visitar</dd></div>
        </dl>
        <button ref={buttonRef} className="btn-primary" onClick={begin} disabled={!ready || started}>
          {ready ? 'Comenzar recorrido' : 'Preparando la escena…'}
        </button>
        <p className="intro-note">Incluye música ambiental · <span className="only-keys">pulsa M para silenciar</span><span className="only-touch">puedes silenciarla arriba a la derecha</span></p>
      </div>
    </section>
  );
}

// Tras un clic con ratón se quita el foco: así Espacio sigue saltando
// en lugar de volver a pulsar el botón. Con teclado el foco se conserva.
const blurOnPointer = (e) => { if (e.detail > 0) e.currentTarget.blur(); };

function IconButton({ label, pressed, onClick, children }) {
  return (
    <button type="button" className="icon-btn" aria-label={label} title={label} aria-pressed={pressed} onClick={(e) => { blurOnPointer(e); onClick(e); }}>
      {children}
    </button>
  );
}

function Toolbar() {
  const muted = useStore((s) => s.muted);
  const cameraMode = useStore((s) => s.cameraMode);
  const quality = useStore((s) => s.quality);
  const helpOpen = useStore((s) => s.helpOpen);
  const textOpen = useStore((s) => s.textOpen);

  return (
    <nav className="toolbar" aria-label="Ajustes de la experiencia">
      <IconButton label={muted ? 'Activar sonido (M)' : 'Silenciar (M)'} pressed={!muted} onClick={toggleMuted}>
        {muted ? <Icon.SoundOff /> : <Icon.SoundOn />}
      </IconButton>
      <IconButton
        label={cameraMode === 'orbit' ? 'Cámara libre — cambiar a seguimiento (C)' : 'Cámara de seguimiento — cambiar a libre (C)'}
        pressed={cameraMode === 'follow'}
        onClick={() => setState({ cameraMode: cameraMode === 'orbit' ? 'follow' : 'orbit' })}
      >
        {cameraMode === 'orbit' ? <Icon.Orbit /> : <Icon.Follow />}
      </IconButton>
      <IconButton
        label={quality === 'high' ? 'Calidad alta — cambiar a rendimiento (Q)' : 'Modo rendimiento — cambiar a calidad alta (Q)'}
        pressed={quality === 'low'}
        onClick={() => setState({ quality: quality === 'high' ? 'low' : 'high' })}
      >
        <Icon.Quality />
      </IconButton>
      <IconButton label="Versión en texto (T)" pressed={textOpen} onClick={() => setState({ textOpen: !textOpen })}>
        <Icon.TextList />
      </IconButton>
      <IconButton label="Controles (H)" pressed={helpOpen} onClick={() => setState({ helpOpen: !helpOpen })}>
        <Icon.Help />
      </IconButton>
    </nav>
  );
}

function Location() {
  const activeId = useStore((s) => s.activePillarId);
  const pillar = activeId ? pillarById[activeId] : null;
  return (
    <header className="brand">
      <p className="brand-name">Portafolio</p>
      <p className="brand-place" aria-live="polite">
        {pillar ? <><span className="brand-num">{pillar.number}</span> {pillar.title}</> : 'Plaza central'}
      </p>
    </header>
  );
}

function Prompt() {
  const nearId = useStore((s) => s.nearPillarId);
  const activeId = useStore((s) => s.activePillarId);
  const hasMoved = useStore((s) => s.hasMoved);
  const near = nearId ? pillarById[nearId] : null;

  let content = null;
  if (near && !activeId) {
    content = (
      <button type="button" className="prompt prompt-action" onClick={(e) => { blurOnPointer(e); enterIsland(near.id); }}>
        <kbd>E</kbd>
        <span>Visitar <em>{near.title}</em></span>
      </button>
    );
  } else if (!hasMoved && !activeId) {
    content = (
      <p className="prompt">
        <span className="only-keys">Usa <kbd>W A S D</kbd> para moverte y acércate a una pieza</span>
        <span className="only-touch">Usa las flechas para moverte y acércate a una pieza</span>
      </p>
    );
  }

  return <div className="prompt-wrap" aria-live="polite">{content}</div>;
}

function IslandPanel() {
  const activeId = useStore((s) => s.activePillarId);
  const pillar = activeId ? pillarById[activeId] : null;
  // Conserva el último contenido para que el panel pueda desvanecerse al cerrar.
  const [shown, setShown] = useState(pillar);
  if (pillar && pillar !== shown) setShown(pillar);

  return (
    <aside className={`panel ${pillar ? 'is-open' : ''}`} aria-hidden={!pillar} aria-labelledby="panel-title" style={{ '--accent': shown?.color }}>
      {shown && (
        <>
          <p className="panel-meta"><span>{shown.number}</span>{shown.tag}</p>
          <h2 id="panel-title" className="panel-title">{shown.title}</h2>
          <p className="panel-text">{shown.description}</p>
          <ul className="panel-list">
            {shown.highlights.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <div className="panel-actions">
            <a className="btn-link" href={shown.repoUrl} target="_blank" rel="noreferrer" tabIndex={pillar ? 0 : -1}>
              {shown.linkLabel} <Icon.ArrowUpRight />
            </a>
            <button type="button" className="btn-ghost" onClick={(e) => { blurOnPointer(e); exitIsland(); }} tabIndex={pillar ? 0 : -1}>
              <Icon.ArrowLeft /> Volver a la plaza
            </button>
          </div>
          <p className="panel-hint">También puedes cruzar el arco de piedra o pulsar <kbd>Esc</kbd></p>
        </>
      )}
    </aside>
  );
}

function HelpDialog() {
  const open = useStore((s) => s.helpOpen);
  const closeRef = useRef();
  useEffect(() => { if (open) closeRef.current?.focus(); }, [open]);
  if (!open) return null;
  return (
    <div className="dialog-backdrop" onClick={() => setState({ helpOpen: false })}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-head">
          <h2 id="help-title">Controles</h2>
          <button ref={closeRef} type="button" className="icon-btn" aria-label="Cerrar" onClick={() => setState({ helpOpen: false })}>
            <Icon.Close />
          </button>
        </div>
        <dl className="keys">
          {CONTROLS.map(([key, action]) => (
            <div key={key}><dt>{key}</dt><dd>{action}</dd></div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function PausedBadge() {
  const paused = useStore((s) => s.paused);
  return paused ? <div className="paused" role="status">En pausa · pulsa <kbd>P</kbd> para continuar</div> : null;
}

const isTypingTarget = (el) => el && (el.tagName === 'BUTTON' || el.tagName === 'A' || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');

function useShortcuts() {
  useEffect(() => {
    const onKeyDown = (e) => {
      const s = getState();
      if (!s.started || e.repeat) return;
      switch (e.code) {
        case 'KeyC': setState({ cameraMode: s.cameraMode === 'orbit' ? 'follow' : 'orbit' }); break;
        case 'KeyM': toggleMuted(); break;
        case 'KeyP': setState({ paused: !s.paused }); break;
        case 'KeyQ': setState({ quality: s.quality === 'high' ? 'low' : 'high' }); break;
        case 'KeyH': setState({ helpOpen: !s.helpOpen }); break;
        case 'KeyT': setState({ textOpen: !s.textOpen }); break;
        case 'Escape':
          if (s.helpOpen) setState({ helpOpen: false });
          else if (s.textOpen) setState({ textOpen: false });
          else if (s.activePillarId) exitIsland();
          break;
        case 'KeyE':
        case 'Enter':
          if (e.code === 'Enter' && isTypingTarget(e.target)) break;
          if (s.nearPillarId && !s.activePillarId) enterIsland(s.nearPillarId);
          break;
        default:
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}

export default function Overlay() {
  const started = useStore((s) => s.started);
  useShortcuts();
  return (
    <>
      <div className="vignette" aria-hidden="true" />
      <div className={`hud ${started ? 'is-visible' : ''}`}>
        <Location />
        <Toolbar />
        <Prompt />
        <IslandPanel />
        <PausedBadge />
      </div>
      <HelpDialog />
      <Intro />
    </>
  );
}
