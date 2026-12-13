import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icon as IconifyIcon } from '@iconify/react';
import { CREDITS_CREATORS } from '../data/credits.js';
import './CreditsPage.css';

const MOBILE_ORDER = ['yash', 'vedant', 'dishant', 'harsh', 'aditya'];

export default function CreditsPage() {
  const [selectedId, setSelectedId] = useState(null);
  const [activeId, setActiveId] = useState(CREDITS_CREATORS[0].id);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, rx: 0, ry: 0 });

  // Mobile game-select state
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false,
  );
  const [mobileIndex, setMobileIndex] = useState(0); // Starts on Yash
  const [mobileInspect, setMobileInspect] = useState(false);
  const [swipeDir, setSwipeDir] = useState('next');
  const swipeStartRef = useRef({ x: 0, y: 0, active: false, moved: false });
  const backgroundTapRef = useRef(null);

  const mobileCreators = useMemo(
    () =>
      MOBILE_ORDER.map((id) => CREDITS_CREATORS.find((c) => c.id === id)).filter(Boolean),
    [],
  );
  const mobileCreator = mobileCreators[mobileIndex] || mobileCreators[0];

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const syncMobile = () => setIsMobile(window.innerWidth <= 768);
    const mq = window.matchMedia('(max-width: 768px)');
    syncMobile();
    mq.addEventListener('change', syncMobile);
    window.addEventListener('resize', syncMobile);
    return () => {
      mq.removeEventListener('change', syncMobile);
      window.removeEventListener('resize', syncMobile);
    };
  }, []);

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
    if (isMobile || !isDetail) return undefined;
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
  }, [isMobile, isDetail, selectedIndex]);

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

  // Mobile character switcher helpers
  const stepMobile = (dir) => {
    setSwipeDir(dir > 0 ? 'next' : 'prev');
    setMobileIndex((prev) => (prev + dir + mobileCreators.length) % mobileCreators.length);
  };

  const selectMobileIndex = (targetIdx) => {
    if (targetIdx === mobileIndex) return;
    setSwipeDir(targetIdx > mobileIndex ? 'next' : 'prev');
    setMobileIndex(targetIdx);
  };

  const handleMobileSwipeStart = (clientX, clientY) => {
    swipeStartRef.current = { x: clientX, y: clientY, active: true, moved: false };
  };

  const handleMobileSwipeEnd = (clientX, clientY) => {
    if (!swipeStartRef.current.active) return;
    swipeStartRef.current.active = false;
    const dx = clientX - swipeStartRef.current.x;
    const dy = clientY - swipeStartRef.current.y;
    swipeStartRef.current.moved = Math.hypot(dx, dy) > 8;
    if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.1) {
      stepMobile(dx < 0 ? 1 : -1);
    }
  };

  const isEmptyStage = (target) => !target.closest(
    '.credits-glass-surface, .credits-switcher-strip, button, a'
  );

  const beginBackgroundTap = (event) => {
    backgroundTapRef.current = (isMobile ? mobileInspect : isDetail) && event.isPrimary &&
      event.button === 0 && isEmptyStage(event.target)
      ? { id: event.pointerId, x: event.clientX, y: event.clientY }
      : null;
  };

  const endBackgroundTap = (event) => {
    const start = backgroundTapRef.current;
    backgroundTapRef.current = null;
    if (start?.id !== event.pointerId || !isEmptyStage(event.target)) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 8) {
      if (isMobile) setMobileInspect(false);
      else setSelectedId(null);
    }
  };

  const cancelMovedBackgroundTap = (event) => {
    const start = backgroundTapRef.current;
    if (start?.id === event.pointerId && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) {
      backgroundTapRef.current = null;
    }
  };

  const renderPortraitAndReceipt = (creator, { interactive = true, edition = creator.edition } = {}) => (
    <>
      <div
        className="credits-portrait-card credits-glass-surface"
        onPointerMove={handleGlassMove}
      >
        <div className="credits-portrait-frame">
          <img
            src={creator.portraitImage}
            alt={`${creator.fullName} studio portrait`}
            className="credits-portrait-img"
            style={{ objectPosition: creator.portraitPos || 'center 28%' }}
          />
        </div>

        <div className="credits-portrait-meta">
          <h2>{creator.fullName}</h2>
          <span className="credits-portrait-role">{creator.role}</span>
          <p>{creator.tagline}</p>
        </div>
      </div>

      <div
        className="credits-receipt-card credits-glass-surface"
        onPointerMove={handleGlassMove}
      >
        <div className="credits-receipt-head">
          <div>
            <span className="credits-receipt-brand">DSAVATION°</span>
            <span className="credits-receipt-sub">{creator.serial}</span>
          </div>
          <span className="credits-receipt-edition">#{edition}</span>
        </div>

        <div className="credits-receipt-divider" />

        <ul className="credits-receipt-list">
          {creator.receiptItems.map((item) => (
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
            <strong>{creator.propLabel}</strong>
          </div>
        </div>

        <div className="credits-receipt-actions">
          <a
            href={creator.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={interactive ? 0 : -1}
            className="credits-social-btn"
          >
            <IconifyIcon icon="mdi:github" width={16} height={16} />
            <span>GITHUB</span>
            <IconifyIcon icon="mdi:arrow-top-right" width={13} height={13} />
          </a>
          <a
            href={creator.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={interactive ? 0 : -1}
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
    </>
  );

  const mobileSwitcher = (
    <div className="credits-switcher-strip is-visible" aria-label="Choose character">
      {mobileCreators.map((creator, idx) => {
        const isSelected = idx === mobileIndex;
        return (
          <button
            key={creator.id}
            type="button"
            className={`credits-switch-pill ${isSelected ? 'active' : ''}`}
            onClick={() => selectMobileIndex(idx)}
            aria-label={creator.fullName}
            aria-pressed={isSelected}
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
  );

  return (
    <section className="credits-page" aria-label="Team DSAvation Credits">
      <div
        className={`credits-stage ${
          isMobile ? (mobileInspect ? 'is-detail' : 'is-lineup') : isDetail ? 'is-detail' : 'is-lineup'
        }`}
        onPointerDown={beginBackgroundTap}
        onPointerMove={cancelMovedBackgroundTap}
        onPointerUp={endBackgroundTap}
        onPointerCancel={() => { backgroundTapRef.current = null; }}
      >
        {/* Fixed centered TEAM header reading into giant DSAVATION backdrop */}
        <header className="credits-stage-topbar">
          {isMobile && mobileInspect && (
            <button
              type="button"
              className="credits-mobile-arrow credits-mobile-back"
              aria-label="Back to character"
              onClick={() => setMobileInspect(false)}
            >
              <IconifyIcon icon="mdi:arrow-left" width={18} height={18} />
            </button>
          )}
          <div className="credits-brand-mark">
            <span>TEAM</span>
          </div>
        </header>

        {/* Locked giant slanted DSAvation backdrop typography */}
        <div className="credits-backdrop-word" aria-hidden="true">
          DSAVATION
        </div>

        {isMobile ? (
          /* ================================================================
             MOBILE GAME-STYLE CHARACTER SELECT & INSPECT CARDS
             ================================================================ */
          <div
            className="credits-mobile-shell"
            onTouchCancel={() => { swipeStartRef.current.active = false; }}
            onTouchStart={(e) => {
              const t = e.touches?.[0];
              if (t) handleMobileSwipeStart(t.clientX, t.clientY);
            }}
            onTouchEnd={(e) => {
              const t = e.changedTouches?.[0];
              if (t) handleMobileSwipeEnd(t.clientX, t.clientY);
            }}
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse') handleMobileSwipeStart(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (e.pointerType === 'mouse') handleMobileSwipeEnd(e.clientX, e.clientY);
            }}
          >
            {!mobileInspect ? (
              <div className="credits-mobile-select">
                <div className="credits-mobile-carousel">
                  <button
                    type="button"
                    className="credits-mobile-arrow is-prev"
                    onClick={() => stepMobile(-1)}
                    aria-label="Previous character"
                  >
                    <IconifyIcon icon="mdi:chevron-left" width={22} height={22} />
                  </button>

                  <div
                    key={mobileCreator.id}
                    className={`credits-mobile-hero dir-${swipeDir}`}
                    data-creator={mobileCreator.id}
                    style={{ '--figure-accent': mobileCreator.accent }}
                    onClick={(event) => {
                      if (event.detail === 0 || !swipeStartRef.current.moved) setMobileInspect(true);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setMobileInspect(true);
                      }
                    }}
                    aria-label={`Inspect ${mobileCreator.fullName}`}
                  >
                    <div
                      className="credits-mobile-aura"
                      style={{
                        background: `radial-gradient(circle at 50% 55%, color-mix(in srgb, ${mobileCreator.accent} 44%, rgba(255,255,255,0.2)), transparent 68%)`,
                      }}
                    />

                    <div className="credits-mobile-figure-wrap">
                      <img
                        src={mobileCreator.figureImage}
                        alt={`${mobileCreator.fullName} action figure`}
                        className="credits-mobile-figure-img"
                        style={{ transform: `translateX(${mobileCreator.footShift || '0%'})` }}
                        draggable={false}
                      />
                    </div>

                    <div className="credits-pedestal credits-pedestal-mobile">
                      <div className="credits-pedestal-beam" />
                      <div className="credits-pedestal-top" />
                      <div className="credits-pedestal-body">
                        <span className="credits-pedestal-name">{mobileCreator.standName}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="credits-mobile-arrow is-next"
                    onClick={() => stepMobile(1)}
                    aria-label="Next character"
                  >
                    <IconifyIcon icon="mdi:chevron-right" width={22} height={22} />
                  </button>
                </div>
              </div>
            ) : (
              <div key={mobileCreator.id} className={`credits-mobile-cards dir-${swipeDir}`}>
                {renderPortraitAndReceipt(mobileCreator, {
                  edition: mobileCreator.id === 'yash' ? String(mobileIndex + 1).padStart(2, '0') : mobileCreator.edition,
                })}
              </div>
            )}

            <footer className="credits-mobile-footer">
              {!mobileInspect && mobileSwitcher}
              <span className="credits-mobile-hint">
                <IconifyIcon icon="mdi:gesture-swipe-horizontal" width={15} height={15} />
                Swipe to switch
              </span>
            </footer>
          </div>
        ) : (
          /* ================================================================
             DESKTOP 5-FIGURE LINEUP & 3-PANEL LIQUID GLASS SHOWCASE
             ================================================================ */
          <>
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
                      data-creator={creator.id}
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
                        data-creator={activeCreator.id}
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

                      {renderPortraitAndReceipt(activeCreator, { interactive: isDetail })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Fixed-height bottom bar */}
            <footer className={`credits-stage-footer ${isDetail ? 'is-detail-footer' : ''}`}>
              <div className="credits-footer-left">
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

              {isDetail ? (
                <button type="button" className="credits-cta-pill" onClick={() => setSelectedId(null)}>
                  <span>Back to Crew</span>
                  <span className="credits-cta-plus">
                    <IconifyIcon icon="mdi:view-grid-outline" width={18} height={18} />
                  </span>
                </button>
              ) : (
                <span className="credits-view-hint credits-desktop-lineup-hint">Click a character to view details</span>
              )}
            </footer>
          </>
        )}
      </div>
      {isMobile && !mobileInspect && (
        <p className="credits-view-hint credits-mobile-view-hint">Tap a character to view details</p>
      )}
    </section>
  );
}
