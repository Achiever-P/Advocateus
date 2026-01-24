import { useNavigate } from 'react-router-dom';

function isValidObjectId(id) {
  return /^[a-f\d]{24}$/i.test(id);
}

const DocumentFeatureCard = ({
  title,
  icon,
  description,
  action,
  docId,
  disabled,
  onClick,
}) => {
  const navigate = useNavigate();

  const routeMap = {
    'View PDF': docId ? `/attorney/view-document/${docId}` : null,
    'Convert File': '/convert',
    'Manage PDFs': '/merge-split',
    'Start Signing': '/sign',
    'Generate Doc': '/generate',
    'View History': docId ? `/versions/${docId}` : null,
    Collaborate: '/collaborate',
    'Capture File': '/capture',
    Upload: '/upload',
  };

  const handleCardClick = (e) => {
    if (disabled) return;
    addRipple(e);
    const route = routeMap[action];
    if (!route || (action === 'View PDF' && !isValidObjectId(docId))) {
      alert('Please select a valid document first');
      return;
    }
    if (onClick) return onClick();
    navigate(route);
  };

  const handleButtonClick = (e) => {
    e.stopPropagation();
    if (disabled) return;
    addRipple(e);
    const route = routeMap[action];
    if (!route || (action === 'View PDF' && !isValidObjectId(docId))) {
      alert('Please select a valid document first');
      return;
    }
    if (onClick) return onClick();
    navigate(route);
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      handleCardClick(e);
    }
  };

  // Ripple effect helper
  const addRipple = (e) => {
    const card = e.currentTarget;
    const circle = document.createElement('span');
    const diameter = Math.max(card.clientWidth, card.clientHeight);
    const radius = diameter / 2;
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${e.clientX - card.getBoundingClientRect().left - radius}px`;
    circle.style.top = `${e.clientY - card.getBoundingClientRect().top - radius}px`;
    circle.classList.add('docfeature-ripple');
    const ripple = card.getElementsByClassName('docfeature-ripple')[0];
    if (ripple) ripple.remove();
    card.appendChild(circle);
  };

  return (
    <>
      <style>{`
        .docfeature-card {
          background: #fff;
          border-radius: 18px;
          box-shadow: 0 4px 18px rgba(30, 64, 175, 0.10), 0 1.5px 6px rgba(0,0,0,0.04);
          border: 1.5px solid #e5e7eb;
          padding: clamp(1.5rem, 4vw, 2rem) clamp(1rem, 3vw, 1.75rem) clamp(1rem, 3vw, 1.5rem) clamp(1rem, 3vw, 1.75rem);
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: space-between;
          min-height: clamp(200px, 25vw, 220px);
          transition: box-shadow 0.18s, transform 0.18s, border-color 0.18s;
          cursor: ${disabled ? 'not-allowed' : 'pointer'};
          position: relative;
          outline: none;
          opacity: ${disabled ? 0.6 : 1};
          pointer-events: ${disabled ? 'none' : 'auto'};
          width: 100%;
          box-sizing: border-box;
        }
        .docfeature-card:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px #2563eb33, 0 8px 32px rgba(30, 64, 175, 0.16);
        }
        .docfeature-card:hover {
          box-shadow: 0 8px 32px rgba(30, 64, 175, 0.16), 0 2px 12px rgba(0,0,0,0.08);
          transform: translateY(-4px) scale(1.025);
        }
        .docfeature-card:active {
          transform: scale(0.98);
        }
        .docfeature-icon {
          font-size: clamp(1.8rem, 4vw, 2.2rem);
          margin-bottom: clamp(0.5rem, 2vw, 0.625rem);
          transition: transform 0.25s cubic-bezier(.4,2,.6,1), color 0.18s;
          flex-shrink: 0;
        }
        .docfeature-card:hover .docfeature-icon {
          transform: scale(1.18) rotate(-8deg);
          filter: brightness(1.2);
        }
        .docfeature-title {
          font-size: clamp(1rem, 2.5vw, 1.35rem);
          font-weight: 800;
          color: #1e293b;
          margin-bottom: clamp(0.375rem, 1.5vw, 0.5rem);
          display: flex;
          align-items: center;
          gap: clamp(0.5rem, 2vw, 0.625rem);
          line-height: 1.3;
          word-wrap: break-word;
          hyphens: auto;
        }
        .docfeature-desc {
          color: #475569;
          font-size: clamp(0.875rem, 2vw, 1.05rem);
          margin-bottom: clamp(0.75rem, 3vw, 1.125rem);
          line-height: 1.5;
          word-wrap: break-word;
          hyphens: auto;
          flex-grow: 1;
        }
        .docfeature-btn {
          margin-top: auto;
          padding: clamp(0.625rem, 2vw, 0.75rem) clamp(1rem, 3vw, 1.375rem);
          background: linear-gradient(90deg, #2563eb 0%, #1e40af 100%);
          color: #fff;
          border-radius: 8px;
          font-weight: 700;
          font-size: clamp(0.875rem, 2vw, 1rem);
          border: none;
          box-shadow: 0 1.5px 6px rgba(37,99,235,0.10);
          cursor: ${disabled ? 'not-allowed' : 'pointer'};
          transition: background 0.18s, box-shadow 0.18s, transform 0.15s;
          opacity: ${disabled ? 0.6 : 1};
          pointer-events: ${disabled ? 'none' : 'auto'};
          width: 100%;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .docfeature-btn:hover {
          background: #1e40af;
          box-shadow: 0 2.5px 10px rgba(37,99,235,0.13);
          transform: scale(1.06);
        }
        .docfeature-btn:active {
          transform: scale(0.97);
        }
        .docfeature-ripple {
          position: absolute;
          border-radius: 50%;
          transform: scale(0);
          animation: docfeature-ripple 0.5s linear;
          background-color: rgba(37,99,235,0.18);
          pointer-events: none;
          z-index: 2;
        }
        @keyframes docfeature-ripple {
          to {
            transform: scale(2.5);
            opacity: 0;
          }
        }
        
        /* Mobile First Responsive Design */
        @media (max-width: 480px) {
          .docfeature-card { 
            padding: 1rem 0.75rem 0.75rem 0.75rem; 
            min-height: 160px;
            border-radius: 12px;
          }
          .docfeature-title { 
            font-size: 1rem;
            margin-bottom: 0.5rem;
          }
          .docfeature-desc {
            font-size: 0.875rem;
            margin-bottom: 0.75rem;
          }
          .docfeature-btn {
            padding: 0.5rem 0.75rem;
            font-size: 0.875rem;
          }
          .docfeature-icon {
            font-size: 1.5rem;
            margin-bottom: 0.5rem;
          }
        }
        
        @media (min-width: 481px) and (max-width: 768px) {
          .docfeature-card { 
            padding: 1.25rem 1rem 1rem 1rem; 
            min-height: 180px;
          }
          .docfeature-title { 
            font-size: 1.1rem;
          }
          .docfeature-desc {
            font-size: 0.95rem;
          }
          .docfeature-btn {
            padding: 0.625rem 1rem;
            font-size: 0.9rem;
          }
        }
        
        @media (min-width: 769px) and (max-width: 1024px) {
          .docfeature-card { 
            padding: 1.5rem 1.25rem 1.25rem 1.25rem; 
            min-height: 200px;
          }
          .docfeature-title { 
            font-size: 1.2rem;
          }
          .docfeature-desc {
            font-size: 1rem;
          }
          .docfeature-btn {
            padding: 0.75rem 1.25rem;
            font-size: 0.95rem;
          }
        }
        
        @media (min-width: 1025px) {
          .docfeature-card { 
            padding: 2rem 1.75rem 1.5rem 1.75rem; 
            min-height: 220px;
          }
          .docfeature-title { 
            font-size: 1.35rem;
          }
          .docfeature-desc {
            font-size: 1.05rem;
          }
          .docfeature-btn {
            padding: 0.75rem 1.375rem;
            font-size: 1rem;
          }
        }
        
        /* Large screens optimization */
        @media (min-width: 1400px) {
          .docfeature-card {
            min-height: 240px;
          }
          .docfeature-title {
            font-size: 1.4rem;
          }
          .docfeature-desc {
            font-size: 1.1rem;
          }
        }
      `}</style>
      <div
        className="docfeature-card"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={handleKeyDown}
        role="button"
        aria-label={title + ' feature'}
      >
        {icon && <span className="docfeature-icon">{icon}</span>}
        <div className="docfeature-title">{title}</div>
        <div className="docfeature-desc">{description}</div>
        <button
          type="button"
          tabIndex={-1}
          onClick={handleButtonClick}
          className="docfeature-btn"
          disabled={disabled}
        >
          {action}
        </button>
      </div>
    </>
  );
};

export default DocumentFeatureCard;
