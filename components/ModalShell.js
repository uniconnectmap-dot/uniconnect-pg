import React, { useEffect } from "react";

// Shared dialog frame: overlay, card, header with eyebrow/title/close.
const ModalShell = ({ show, onHide, eyebrow, title, wide, children, footer, bodyClassName }) => {
  useEffect(() => {
    if (!show) return;
    const onKey = (e) => e.key === "Escape" && onHide();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show, onHide]);

  if (!show) return null;

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onHide()}>
      <div className={`modal-card${wide ? " wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <div>
            {eyebrow && <p className="modal-eyebrow">{eyebrow}</p>}
            <h2 className="modal-title">{title}</h2>
          </div>
          <button className="modal-close" onClick={onHide} aria-label="Close">
            ✕
          </button>
        </div>
        <div className={`modal-body ${bodyClassName || ""}`}>{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
};

export default ModalShell;
