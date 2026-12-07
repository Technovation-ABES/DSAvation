import React, { useEffect, useMemo, useState } from 'react';

const CURATED_FACTS = [
  {
    kind: 'Did you know?',
    prefix: '',
    subject: 'Valid Anagram',
    middle: ' can be solved by ',
    highlight: 'Frequency counting',
    suffix: ' in a single pass.',
  },
  {
    kind: 'Quick trick',
    prefix: 'Since ',
    subject: 'a ^ a = 0',
    middle: ', XORing every element finds ',
    highlight: 'Single Number',
    suffix: ' in O(1) space.',
  },
  {
    kind: 'Quick trick',
    prefix: 'On sorted arrays, ',
    subject: 'opposite pointers',
    middle: ' reduce pair search from ',
    highlight: 'O(n²) to O(n)',
    suffix: '.',
  },
  {
    kind: 'Pattern note',
    prefix: 'For contiguous subarrays, expand ',
    subject: 'right',
    middle: ' and shrink ',
    highlight: 'left',
    suffix: ' when the constraint breaks.',
  },
  {
    kind: 'Quick trick',
    prefix: 'When feasibility is monotonic, run ',
    subject: 'binary search on the answer',
    middle: ' instead of ',
    highlight: 'brute force',
    suffix: '.',
  },
  {
    kind: 'Did you know?',
    prefix: 'Finding the next greater element in O(n) uses a ',
    subject: 'Monotonic Stack',
    middle: ' with ',
    highlight: 'amortized O(1)',
    suffix: ' pops.',
  },
];

const ROTATE_MS = 7000;

export const HeroFactBanner = React.memo(function HeroFactBanner({ questions = [] }) {
  const facts = useMemo(() => {
    const generated = [];
    if (Array.isArray(questions) && questions.length > 0) {
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (!q?.title || !q?.pattern) continue;
        if (i % 2 === 0) {
          generated.push({
            kind: 'Did you know?',
            prefix: '',
            subject: q.title,
            middle: ' can be solved using ',
            highlight: q.pattern,
            suffix: q.time ? ` (${q.time}).` : '.',
          });
        } else if (q.algorithm) {
          generated.push({
            kind: 'Quick trick',
            prefix: '',
            subject: q.title,
            middle: ' — ',
            highlight: q.algorithm,
            suffix: '.',
          });
        }
      }
    }
    if (!generated.length) return CURATED_FACTS;
    const merged = [CURATED_FACTS[0]];
    let cIdx = 1;
    for (let i = 0; i < generated.length; i++) {
      if (generated[i].subject === 'Valid Anagram') continue;
      merged.push(generated[i]);
      if ((i + 1) % 3 === 0) {
        merged.push(CURATED_FACTS[cIdx % CURATED_FACTS.length]);
        cIdx++;
      }
    }
    return merged;
  }, [questions]);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = facts.length ? index % facts.length : 0;
  const current = facts[safeIndex] || CURATED_FACTS[0];

  useEffect(() => {
    if (paused || facts.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % facts.length);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [paused, facts.length]);

  const handleNext = () => {
    if (facts.length <= 1) return;
    setIndex((prev) => (prev + 1) % facts.length);
  };

  return (
    <div
      className="hero-fact-line"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onClick={handleNext}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNext();
        }
      }}
      title="Click for next DSA fact or trick"
      aria-live="polite"
    >
      <span className="hero-fact-bulb" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18h6" />
          <path d="M10 22h4" />
          <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
        </svg>
      </span>
      <p key={`${safeIndex}-${current.subject}`} className="hero-fact-text">
        <span className="hero-fact-label">{current.kind}</span>{' '}
        {current.prefix}
        <strong>{current.subject}</strong>
        {current.middle}
        <span className="hero-fact-emphasis">{current.highlight}</span>
        {current.suffix}
      </p>
    </div>
  );
});
