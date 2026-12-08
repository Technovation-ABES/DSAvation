import React, { useEffect } from 'react';
import { PotionIcon, formatPotionQty } from '../common/PotionIcon.jsx';

const SPARK_PARTICLES = Array.from({ length: 14 }, (_, i) => i);

export function PotionRewardModal({
  open,
  earnedAmount = 0.5,
  totalPotions = 0.5,
  onClose,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const normalizedTotal = Math.max(0, Math.round(Number(totalPotions || 0) * 2) / 2);
  const progressPct = normalizedTotal >= 1 ? 100 : Math.min(100, Math.round(normalizedTotal * 100));

  return (
    <div
      className="potion-game-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="potion-reward-title"
      onClick={() => onClose?.()}
    >
      <div className="potion-game-backdrop-glow" aria-hidden="true" />

      <div className="potion-game-stage" onClick={(event) => event.stopPropagation()}>
        <div className="potion-game-visual" aria-hidden="true">
          <div className="potion-god-rays" />
          <div className="potion-god-rays is-secondary" />
          <span className="potion-shockwave sw-1" />
          <span className="potion-shockwave sw-2" />
          <span className="potion-aura-core" />
          {SPARK_PARTICLES.map((idx) => (
            <span className={`potion-ember ember-${idx + 1}`} key={idx} />
          ))}
          <div className="potion-game-bottle">
            <PotionIcon size={150} />
          </div>
        </div>

        <span className="potion-game-kicker">REWARD UNLOCKED</span>

        <div className="potion-game-qty-banner">
          <PotionIcon size={24} />
          <strong>+{formatPotionQty(earnedAmount)}</strong>
        </div>

        <h2 id="potion-reward-title" className="potion-game-title">
          Backlog Recovery Boost!
        </h2>

        <div className="potion-game-meter">
          <div className="potion-game-meter-row">
            <span className="potion-game-meter-label">Current Balance</span>
            <strong className="potion-game-meter-val">
              <PotionIcon size={16} />
              <span>{normalizedTotal < 1 ? `${formatPotionQty(normalizedTotal)} / 1` : formatPotionQty(normalizedTotal)}</span>
            </strong>
          </div>
          <div className="potion-game-track" aria-hidden="true">
            <span className="potion-game-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <p className="potion-game-hint">
            {normalizedTotal >= 1
              ? 'You can now recover and solve a missed challenge!'
              : 'Complete one more Daily Challenge while you have a backlog to reach 1 and unlock a missed question.'}
          </p>
        </div>

        <button
          type="button"
          className="potion-game-claim-btn"
          onClick={() => onClose?.()}
        >
          Collect
        </button>
        <span className="potion-game-tap-hint">Tap anywhere to continue</span>
      </div>
    </div>
  );
}
