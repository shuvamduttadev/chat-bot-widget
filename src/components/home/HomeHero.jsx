import React from 'react';

export default function HomeHero({ title, subtitle }) {
  if (!title && !subtitle) return null;

  return (
    <div className="aisw-home-hero">
      {title ? <div className="aisw-home-title">{title}</div> : null}
      {/* {subtitle ? <div className="aisw-home-subtitle">{subtitle}</div> : null} */}
    </div>
  );
}
