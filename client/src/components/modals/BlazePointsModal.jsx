import React, { useEffect } from 'react';
import { Icon as IconifyIcon } from '@iconify/react';
import PointsPage from '../../pages/PointsPage.jsx';

export function BlazePointsModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;

    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="blaze-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="blaze-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Blaze Points"
      >
        <button
          className="blaze-modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          <IconifyIcon icon="mdi:close" width={22} />
        </button>

        <PointsPage />
      </section>
    </div>
  );
}