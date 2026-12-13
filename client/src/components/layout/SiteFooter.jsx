import React from 'react';
import { Icon } from '@iconify/react';
import { getPathFromView } from '../../routes/routes.js';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <span>DSAvation</span>
      <a className="site-footer-crew" href={getPathFromView('credits')}>
        <Icon icon="mdi:sparkles-outline" width={14} height={14} aria-hidden="true" />
        Meet the Crew
      </a>
      <span>Technovation — The Networking Club</span>
    </footer>
  );
}
