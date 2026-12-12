import React, { useEffect, useRef, useState } from 'react';
import { Icon as IconifyIcon } from '@iconify/react';
import { CREDITS_CREATORS } from '../data/credits.js';
import './CreditsPage.css';

export default function CreditsPage() {
  const [selectedId, setSelectedId] = useState(null);
  const [activeId, setActiveId] = useState(CREDITS_CREATORS[0].id);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, rx: 0, ry: 0 });

  const isDetail = Boolean(selectedId);
  const displayId = selectedId || activeId;
  const selectedIndex = Math.max(
    0,
    CREDITS_CREATORS.findIndex((c) => c.id === displayId),
  );
  const activeCreator = CREDITS_CREATORS[selectedIndex] || CREDITS_CREATORS[0];

  const openCreator = (id) => {
    setActiveId(id);
    setSelectedId(id);
  };

  useEffect(() => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35 });
    setIsDragging(false);
  }, [displayId, isDetail]);

  useEffect(() => {
    if (!isDetail) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedId(null);
      } else if (event.key === 'ArrowRight') {
        const next = CREDITS_CREATORS[(selectedIndex + 1) % CREDITS_CREATORS.length];
        openCreator(next.id);
      } else if (event.key === 'ArrowLeft') {
        const prev =
          CREDITS_CREATORS[(selectedIndex - 1 + CREDITS_CREATORS.length) % CREDITS_CREATORS.length];
        openCreator(prev.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDetail, selectedIndex]);

  const handleStagePointerDown = (event) => {
    setIsDragging(true);
    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      rx: tilt.rx,
      ry: tilt.ry,
    };
  };

  const handleStagePointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const gx = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const gy = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));

    if (isDragging) {
      const dx = event.clientX - dragStartRef.current.x;
      const dy = event.clientY - dragStartRef.current.y;
      setTilt({
        ry: Math.max(-24, Math.min(24, dragStartRef.current.ry + dx * 0.18)),
        rx: Math.max(-14, Math.min(14, dragStartRef.current.rx - dy * 0.12)),
        gx,
        gy,
      });
    } else {
      const nx = (gx - 50) / 50;
      const ny = (gy - 50) / 50;
      setTilt({
        ry: nx * 10,
        rx: -ny * 6,
        gx,
        gy,
      });
    }
  };

  const handleStagePointerUp = () => {
    setIsDragging(false);
  };

  const handleStagePointerLeave = () => {
    setIsDragging(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35 });
  };

  const handleGlassMove = (event) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    el.style.setProperty('--glass-x', `${x.toFixed(1)}%`);
    el.style.setProperty('--glass-y', `${y.toFixed(1)}%`);
  };

  const selectAdjacent = (dir) => {
    const nextIdx = (selectedIndex + dir + CREDITS_CREATORS.length) % CREDITS_CREATORS.length;
    openCreator(CREDITS_CREATORS[nextIdx].id);
  };

  return (
    <section className="credits-page" aria-label="Team DSAvation Credits">
      <div className={`credits-stage ${isDetail ? 'is-detail' : 'is-lineup'}`}>
        {/* Fixed centered TEAM header reading into giant DSAVATION backdrop */}
        <header className="credits-stage-topbar">
          <div className="credits-brand-mark">
            <span>TEAM</span>
          </div>
        </header>

        {/* Locked giant slanted DSAvation backdrop typography (never shifts pixels) */}
        <div className="credits-backdrop-word" aria-hidden="true">
          DSAVATION
        </div>

        {/* Fixed-height body container hosting both layers with silky cross-transition */}
        <div className="credits-stage-body">
          {/* LAYER 1: 5-Figure Lineup */}
          <div
            className={`credits-layer credits-lineup-layer ${isDetail ? 'is-hidden' : 'is-visible'}`}
            aria-hidden={isDetail}
          >
            <div className="credits-lineup-grid">
              {CREDITS_CREATORS.map((creator, index) => (
                <button
                  key={creator.id}
                  type="button"
                  tabIndex={isDetail ? -1 : 0}
                  className={`credits-figure-slot slot-${index}`}
                  style={{ '--figure-accent': creator.accent }}
                  onClick={() => openCreator(creator.id)}
                  aria-label={`Inspect ${creator.fullName} — ${creator.role}`}
                >
                  <span className="credits-figure-tag">{creator.fullName}</span>

                  <div className="credits-figure-visual">
                    <span className="credits-figure-glow" aria-hidden="true" />
                    <img
                      src={creator.figureImage}
                      alt={`${creator.fullName} vinyl action figure`}
                      className="credits-figure-img"
                      style={{ transform: `translateX(${creator.footShift || '0%'})` }}
                      loading="eager"
                    />
                  </div>

                  {/* Black circular stand with hover levitation glow + name plaque */}
                  <div className="credits-pedestal" aria-hidden="true">
                    <div className="credits-pedestal-beam" />
                    <div className="credits-pedestal-top">
                      <span className="credits-pedestal-hover-shadow" />
                    </div>
                    <div className="credits-pedestal-body">
                      <span className="credits-pedestal-name">{creator.standName}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* LAYER 2: Inspect / Detail View */}
          <div
            className={`credits-layer credits-detail-layer ${isDetail ? 'is-visible' : 'is-hidden'}`}
            aria-hidden={!isDetail}
          >
            <div className="credits-detail-layout" key={activeCreator.id}>
              <div className="credits-detail-scroll">
                <div className="credits-detail-panels">
                  {/* Panel 1: Action Figure inside Matching Liquid Glass Display Case */}
                  <div
                    className={`credits-inspect-stage credits-glass-surface ${isDragging ? 'is-dragging' : ''}`}
                    onPointerDown={handleStagePointerDown}
                    onPointerMove={(event) => {
                      handleStagePointerMove(event);
                      handleGlassMove(event);
                    }}
                    onPointerUp={handleStagePointerUp}
                    onPointerLeave={handleStagePointerLeave}
                    style={{ '--figure-accent': activeCreator.accent }}
                  >
                    <div
                      className="credits-inspect-spotlight"
                      style={{
                        background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, color-mix(in srgb, var(--figure-accent, #38bdf8) 38%, rgba(255,255,255,0.22)), transparent 65%)`,
                      }}
                    />

                    <div
                      className="credits-inspect-rig"
                      style={{
                        transform: `perspective(950px) rotateY(${tilt.ry}deg) rotateX(${tilt.rx}deg)`,
                      }}
                    >
                      <img
                        src={activeCreator.figureImage}
                        alt={`${activeCreator.fullName} action figure`}
                        className="credits-inspect-img"
                        style={{ transform: `translateX(${activeCreator.footShift || '0%'})` }}
                        draggable={false}
                      />
                    </div>

                    <div className="credits-pedestal credits-pedestal-lg">
                      <div className="credits-pedestal-beam" />
                      <div className="credits-pedestal-top" />
                      <div className="credits-pedestal-body">
                        <span className="credits-pedestal-name">{activeCreator.standName}</span>
                      </div>
                    </div>
                  </div>

                  {/* Panel 2: Non-Circular Liquid Glass Portrait Card */}
                  <div
                    className="credits-portrait-card credits-glass-surface"
                    onPointerMove={handleGlassMove}
                  >
                    <div className="credits-portrait-frame">
                      <img
                        src={activeCreator.portraitImage}
                        alt={`${activeCreator.fullName} studio portrait`}
                        className="credits-portrait-img"
                        style={{ objectPosition: activeCreator.portraitPos || 'center 28%' }}
                      />
                    </div>

                    <div className="credits-portrait-meta">
                      <h2>{activeCreator.fullName}</h2>
                      <span className="credits-portrait-role">{activeCreator.role}</span>
                      <p>{activeCreator.tagline}</p>
                    </div>
                  </div>

                  {/* Panel 3: Clean Liquid Glass Receipt Card */}
                  <div
                    className="credits-receipt-card credits-glass-surface"
                    onPointerMove={handleGlassMove}
                  >
                    <div className="credits-receipt-head">
                      <div>
                        <span className="credits-receipt-brand">DSAVATION°</span>
                        <span className="credits-receipt-sub">
                          {activeCreator.serial}
                        </span>
                      </div>
                      <span className="credits-receipt-edition">#{activeCreator.edition}</span>
                    </div>

                    <div className="credits-receipt-divider" />

                    <ul className="credits-receipt-list">
                      {activeCreator.receiptItems.map((item) => (
                        <li key={item.code}>
                          <span className="receipt-code">{item.code}</span>
                          <span className="receipt-label">{item.label}</span>
                          <span className="receipt-tag">{item.tag}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="credits-receipt-divider" />

                    <div className="credits-receipt-summary">
                      <div>
                        <span>COLLECTIBLE PROP</span>
                        <strong>{activeCreator.propLabel}</strong>
                      </div>
                    </div>

                    <div className="credits-receipt-actions">
                      <a
                        href={activeCreator.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isDetail ? 0 : -1}
                        className="credits-social-btn"
                      >
                        <IconifyIcon icon="mdi:github" width={16} height={16} />
                        <span>GITHUB</span>
                        <IconifyIcon icon="mdi:arrow-top-right" width={13} height={13} />
                      </a>
                      <a
                        href={activeCreator.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isDetail ? 0 : -1}
                        className="credits-social-btn is-primary"
                      >
                        <IconifyIcon icon="mdi:linkedin" width={16} height={16} />
                        <span>LINKEDIN</span>
                        <IconifyIcon icon="mdi:arrow-top-right" width={13} height={13} />
                      </a>
                    </div>

                    <div className="credits-receipt-barcode" aria-hidden="true">
                      <div className="credits-barcode-bars" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Fixed-height bottom bar */}
        <footer className={`credits-stage-footer ${isDetail ? 'is-detail-footer' : ''}`}>
          <div className="credits-footer-left">
            {isDetail && (
              <div className="credits-nav-arrows">
                <button
                  type="button"
                  className="credits-mini-arrow"
                  onClick={() => selectAdjacent(-1)}
                  aria-label="Previous creator"
                >
                  <IconifyIcon icon="mdi:chevron-left" width={18} height={18} />
                </button>
                <button
                  type="button"
                  className="credits-mini-arrow"
                  onClick={() => selectAdjacent(1)}
                  aria-label="Next creator"
                >
                  <IconifyIcon icon="mdi:chevron-right" width={18} height={18} />
                </button>
              </div>
            )}
            <h1 className="credits-footer-title">
              {isDetail ? activeCreator.standName : 'THE CREW'}
            </h1>
          </div>

          <div className={`credits-switcher-strip ${isDetail ? 'is-visible' : 'is-hidden'}`} aria-label="Switch creator">
            {CREDITS_CREATORS.map((creator) => {
              const isSelected = creator.id === activeCreator.id;
              return (
                <button
                  key={creator.id}
                  type="button"
                  tabIndex={isDetail ? 0 : -1}
                  className={`credits-switch-pill ${isSelected ? 'active' : ''}`}
                  onClick={() => openCreator(creator.id)}
                  aria-label={creator.fullName}
                  title={creator.fullName}
                >
                  <img
                    src={creator.portraitImage}
                    alt=""
                    className="credits-switch-thumb"
                    style={{ objectPosition: creator.portraitPos || 'center 26%' }}
                  />
                  <span className="credits-switch-name">{creator.standName}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="credits-cta-pill"
            onClick={() => (isDetail ? setSelectedId(null) : openCreator(CREDITS_CREATORS[0].id))}
          >
            <span>{isDetail ? 'LINEUP' : 'INSPECT CREW'}</span>
            <span className="credits-cta-plus">
              <IconifyIcon
                icon={isDetail ? 'mdi:view-grid-outline' : 'mdi:plus'}
                width={isDetail ? 18 : 20}
                height={isDetail ? 18 : 20}
              />
            </span>
          </button>
        </footer>
      </div>
    </section>
  );
}
