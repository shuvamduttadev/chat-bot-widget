import React from 'react';

export default function ConversationSkeleton() {
  return (
    <div
      className="aisw-message-item"
      aria-hidden="true"
      style={{ pointerEvents: 'none', cursor: 'default' }}
    >
      <div className="aisw-message-avatar-wrap">
        <div
          className="aisw-message-avatar"
          style={{
            background: 'linear-gradient(90deg, #e2e8f0 25%, #cbd5e1 50%, #e2e8f0 75%)',
            backgroundSize: '200% 100%',
            animation: 'aisw-shimmer 1.4s infinite',
            color: 'transparent',
          }}
        >
          &nbsp;
        </div>
      </div>
      <div className="aisw-message-meta" style={{ flex: 1, gap: 6, display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            height: 13,
            width: '60%',
            borderRadius: 6,
            background: 'linear-gradient(90deg, #e2e8f0 25%, #cbd5e1 50%, #e2e8f0 75%)',
            backgroundSize: '200% 100%',
            animation: 'aisw-shimmer 1.4s infinite',
          }}
        />
        <div
          style={{
            height: 11,
            width: '85%',
            borderRadius: 6,
            background: 'linear-gradient(90deg, #e2e8f0 25%, #cbd5e1 50%, #e2e8f0 75%)',
            backgroundSize: '200% 100%',
            animation: 'aisw-shimmer 1.4s 0.15s infinite',
          }}
        />
      </div>
      <style>{`
        @keyframes aisw-shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
