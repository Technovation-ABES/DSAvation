import React, { useId, useState } from 'react';
import { Icon } from '../common/Icon.jsx';

export function DashboardDisclosure({ title, count, actions, open, onToggle, children }) {
  const [localOpen, setLocalOpen] = useState(false);
  const expanded = open ?? localOpen;
  const toggle = onToggle ?? (() => setLocalOpen((previous) => !previous));
  const contentId = useId();

  return (
    <section className="panel dashboard-activity-panel water-glass-card dashboard-disclosure">
      <div className={`panel-heading dashboard-disclosure-header${actions ? ' has-actions' : ''}`}>
        <h2 className="dashboard-disclosure-heading">
          <button
            type="button"
            className="dashboard-disclosure-toggle"
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={toggle}
          >
            <span className="dashboard-disclosure-label">
              <span className="dashboard-disclosure-title">{title}</span>
              {count != null && <span className="count-badge">{count}</span>}
            </span>
            <span className="dashboard-disclosure-chevron" aria-hidden="true">
              <Icon name="chevron" size={14} />
            </span>
          </button>
        </h2>
        {actions && <div className="dashboard-disclosure-actions">{actions}</div>}
      </div>
      <div className="dashboard-disclosure-body" id={contentId} hidden={!expanded}>
        {expanded && children}
      </div>
    </section>
  );
}
