import React, { useState, useEffect } from 'react';
import { createAvatarDataUri } from '../../utils/avatar.js';

export const MemberAvatar = React.memo(function MemberAvatar({
  person,
  style,
  seed,
  url,
  className = '',
  label = '',
}) {
  const avatarStyle = style || person?.avatarStyle || 'critters';
  const customUrl = url || person?.avatarUrl || (avatarStyle === 'custom' ? (seed || person?.avatarSeed) : null);
  const customSrc = /^https?:\/\//i.test(customUrl || '') ? customUrl : null;
  const avatarSeed = seed || person?.avatarSeed || person?.id || 'dsavation-member';
  const [generatedSrc, setGeneratedSrc] = useState(null);
  const [failed, setFailed] = useState(false);
  const src = customSrc || generatedSrc;

  useEffect(() => {
    let active = true;
    setFailed(false);
    if (customSrc) return undefined;
    createAvatarDataUri(avatarStyle, avatarSeed).then((dataUri) => {
      if (active) setGeneratedSrc(dataUri);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [avatarStyle, avatarSeed, customSrc]);

  if (failed || !src) {
    const fallbackText = (person?.name || label || '?')[0].toUpperCase();
    return <span className={`avatar-fallback ${className}`} aria-hidden="true">{fallbackText}</span>;
  }
  return (
    <img
      src={src}
      alt={person?.name ? `${person.name}'s avatar` : 'Member avatar'}
      className={`member-avatar ${className}`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
});

