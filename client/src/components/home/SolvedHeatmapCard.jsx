import React, { useId, useMemo, useState } from 'react';
import { Icon } from '../common/Icon.jsx';
import { localDay } from '../../utils/dateUtils.js';

function formatShortDate(dateKey) {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export const SolvedHeatmapCard = React.memo(function SolvedHeatmapCard({
  account,
  progress,
}) {
  const [inspectedDay, setInspectedDay] = useState(null);
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const patternId = `quest-grid-tex-${safeId}`;
  const waveGrad1 = `quest-wave-g1-${safeId}`;
  const waveGrad2 = `quest-wave-g2-${safeId}`;

  const {
    monthTitle,
    leadingPadding,
    days,
    monthSolved,
    monthActiveDays,
    currentStreak,
  } = useMemo(() => {
    const counts = new Map();
    if (account && progress) {
      for (const solvedAt of Object.values(progress)) {
        if (!solvedAt) continue;
        const dateKey = new Intl.DateTimeFormat('sv-SE', {
          timeZone: 'Asia/Kolkata',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).format(new Date(solvedAt));
        counts.set(dateKey, (counts.get(dateKey) || 0) + 1);
      }
    }

    const today = localDay();
    const todayDate = new Date(`${today}T00:00:00.000Z`);
    const year = todayDate.getUTCFullYear();
    const monthIndex = todayDate.getUTCMonth();
    const monthKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    const title = todayDate.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });

    const numDays = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    const firstDow = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();

    const dayList = [];
    let solvedInMonth = 0;
    let activeInMonth = 0;

    for (let d = 1; d <= numDays; d++) {
      const dateKey = `${monthKey}-${String(d).padStart(2, '0')}`;
      const inRange = dateKey <= today;
      const count = inRange ? (counts.get(dateKey) || 0) : 0;
      if (count > 0) {
        solvedInMonth += count;
        activeInMonth += 1;
      }
      const level = count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;
      dayList.push({
        dateKey,
        day: d,
        inRange,
        count,
        level,
        isToday: dateKey === today,
        label: formatShortDate(dateKey),
      });
    }

    return {
      monthTitle: title,
      leadingPadding: firstDow,
      days: dayList,
      monthSolved: solvedInMonth,
      monthActiveDays: activeInMonth,
    };
  }, [account, progress]);

  return (
    <article className="overview-card quest-heatmap-card" aria-label="Current month solved questions heatmap">
      {/* Theme-Adaptive SVG Background Texture */}
      <svg
        className="quest-bg-texture"
        viewBox="0 0 600 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          {/* Crisp isometric diamond/grid blueprint texture */}
          <pattern id={patternId} width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M16 0 L32 16 L16 32 L0 16 Z"
              fill="none"
              className="tex-mesh"
              strokeWidth="1"
            />
            <circle cx="16" cy="16" r="1.4" className="tex-node" />
          </pattern>

          <linearGradient id={waveGrad1} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" className="tex-wave1-a" />
            <stop offset="100%" className="tex-wave1-b" />
          </linearGradient>

          <linearGradient id={waveGrad2} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" className="tex-wave2-a" />
            <stop offset="100%" className="tex-wave2-b" />
          </linearGradient>
        </defs>

        {/* Full-card geometric pattern */}
        <rect width="600" height="300" fill={`url(#${patternId})`} />

        {/* Layered organic topographic wave bands across lower/right canvas */}
        <path
          d="M0 170 C 130 120, 260 220, 410 155 C 500 116, 555 140, 600 125 L 600 300 L 0 300 Z"
          fill={`url(#${waveGrad1})`}
        />
        <path
          d="M0 225 C 160 175, 310 265, 470 205 C 535 180, 575 195, 600 185 L 600 300 L 0 300 Z"
          fill={`url(#${waveGrad2})`}
        />

        {/* Crisp accent contour lines */}
        <path
          d="M0 170 C 130 120, 260 220, 410 155 C 500 116, 555 140, 600 125"
          fill="none"
          className="tex-contour"
          strokeWidth="1.5"
        />
        <path
          d="M0 225 C 160 175, 310 265, 470 205 C 535 180, 575 195, 600 185"
          fill="none"
          className="tex-contour-alt"
          strokeWidth="1.25"
        />
      </svg>

      {/* Compact Top Bar: Current Month + Stat Tokens */}
      <div className="quest-top-bar">
        <div className="quest-month-pill">
          <span className="quest-month-dot" aria-hidden="true" />
          <strong>{monthTitle}</strong>
        </div>

        <div className="quest-tokens-row">
          <div className="quest-token-pill" title="Solved this month">
            <span className="quest-token-icon is-solved" aria-hidden="true">
              <Icon name="check" size={11} />
            </span>
            <span className="quest-token-label">Solved</span>
            <span className="quest-token-count">{account ? monthSolved : '0'}</span>
          </div>

          <div className="quest-token-pill" title="Active days this month">
            <span className="quest-token-icon is-days" aria-hidden="true">
              <Icon name="calendar" size={11} />
            </span>
            <span className="quest-token-label">Active</span>
            <span className="quest-token-count">{account ? `${monthActiveDays}d` : '0d'}</span>
          </div>
        </div>
      </div>

      {/* Calendar Grid directly over textured canvas (no opaque inner box hiding the SVG) */}
      <div className={`quest-board-tray ${!account ? 'is-guest' : ''}`}>
        <div className="quest-weekdays-row" aria-hidden="true">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        <div
          className="quest-month-grid"
          role="grid"
          aria-label={`${monthTitle} solved problems grid`}
          onMouseLeave={() => setInspectedDay(null)}
        >
          {Array.from({ length: leadingPadding }).map((_, i) => (
            <span key={`pad-${i}`} className="quest-tile-pad" aria-hidden="true" />
          ))}
          {days.map((day) => {
            const titleText = !day.inRange
              ? `${day.label} (upcoming)`
              : `${day.count} solved on ${day.label}`;
            return (
              <button
                key={day.dateKey}
                type="button"
                disabled={!day.inRange}
                className={`quest-tile quest-day-tile level-${day.level} ${!day.inRange ? 'is-future' : ''} ${day.isToday ? 'is-today' : ''} ${inspectedDay?.dateKey === day.dateKey ? 'is-selected' : ''}`}
                title={titleText}
                aria-label={titleText}
                onMouseEnter={() => day.inRange && setInspectedDay(day)}
                onFocus={() => day.inRange && setInspectedDay(day)}
                onClick={() => day.inRange && setInspectedDay((cur) => (cur?.dateKey === day.dateKey ? null : day))}
              >
                <span className="quest-day-num">{day.day}</span>
              </button>
            );
          })}
        </div>

        {!account && (
          <div className="quest-guest-overlay">
            <span>Sign in to track {monthTitle}</span>
          </div>
        )}
      </div>

      {/* Compact Footer: Inspected Day Readout & Legend */}
      <div className="quest-card-footer">
        {inspectedDay ? (
          <div className="quest-inspect-pill">
            <strong>{inspectedDay.count} solved</strong>
            <span>on {inspectedDay.label}</span>
          </div>
        ) : (
          <span className="quest-hint-text">This month&apos;s activity</span>
        )}

        <div className="quest-legend" aria-hidden="true">
          <span>Less</span>
          <i className="quest-tile level-0" />
          <i className="quest-tile level-1" />
          <i className="quest-tile level-2" />
          <i className="quest-tile level-3" />
          <i className="quest-tile level-4" />
          <span>More</span>
        </div>
      </div>
    </article>
  );
});
