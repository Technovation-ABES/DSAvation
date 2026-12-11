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

export const HeroFactBanner = React.memo(function HeroFactBanner({ questions = [] }) {
  const facts = useMemo(() => {
    if (!Array.isArray(questions) || questions.length === 0) return CURATED_FACTS;

    return [...questions]
      .reverse()
      .filter((question) => question?.title && question?.pattern)
      .map((question, index) => {
        if (index % 2 === 0) {
          return {
            kind: 'Did you know?',
            prefix: '',
            subject: question.title,
            middle: ' can be solved using ',
            highlight: question.pattern,
            suffix: question.time ? ` (${question.time}).` : '.',
          };
        }

        return {
          kind: 'Quick trick',
          prefix: '',
          subject: question.title,
          middle: ' — ',
          highlight: question.algorithm || question.pattern,
          suffix: '.',
        };
      });
  }, [questions]);

  const [index, setIndex] = useState(0);

  const safeIndex = facts.length ? index % facts.length : 0;
  const current = facts[safeIndex] || CURATED_FACTS[0];

  useEffect(() => {
    setIndex(0);
  }, [facts]);

  const handleNext = () => {
    if (facts.length <= 1) return;
    setIndex((prev) => (prev + 1) % facts.length);
  };

  return (
    <div
      className="hero-fact-line"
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
