import React from 'react';
import { Icon } from '@iconify/react';
import { getPathFromView } from '../../routes/routes.js';

export function SiteFooter({ navigate }) {
  return (
    <footer className="site-footer">
      <span>DSAvation</span>
      <a
        className="site-footer-crew"
        href={getPathFromView('credits')}
        onClick={(event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          navigate('credits');
          window.scrollTo(0, 0);
        }}
      >
        <Icon icon="mdi:sparkles-outline" width={14} height={14} aria-hidden="true" />
        Meet the Crew
      </a>
      <span>Technovation<span className="site-footer-club-description"> — The Networking Club</span></span>
    </footer>
  );
}
