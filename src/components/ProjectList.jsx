import { pillars } from '../data/pillars';

/**
 * Alternativa 100 % HTML a la escena 3D.
 * Siempre está en el DOM para lectores de pantalla y navegación por teclado;
 * el botón "Versión en texto" de la barra (o la falta de WebGL) la hace visible.
 */
export default function ProjectList({ id, isOpen, onClose }) {
  return (
    <section
      id={id}
      className={`project-list${isOpen ? ' project-list--open' : ''}`}
      aria-labelledby={`${id}-title`}
    >
      <div className="project-list__head">
        <h2 id={`${id}-title`} className="project-list__title">Contenido del portafolio</h2>
        {onClose && (
          <button type="button" className="project-list__close" onClick={onClose} tabIndex={isOpen ? 0 : -1}>
            Cerrar<span className="sr-only"> versión en texto</span>
          </button>
        )}
      </div>
      <p className="project-list__intro">La misma información de la escena 3D, en formato de texto.</p>

      <ul className="project-list__items">
        {pillars.map((pillar) => (
          <li key={pillar.id} className="project-card" style={{ '--accent': pillar.color }}>
            <p className="project-card__meta"><span>{pillar.number}</span>{pillar.tag}</p>
            <h3 className="project-card__title">{pillar.title}</h3>
            <p className="project-card__text">{pillar.description}</p>
            <ul className="project-card__list">
              {pillar.highlights.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <a className="project-card__link" href={pillar.repoUrl} target="_blank" rel="noreferrer noopener">
              {pillar.linkLabel}
              <span className="sr-only">: {pillar.title} (se abre en una pestaña nueva)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
