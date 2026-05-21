import React from 'react';
import { RefreshCw } from 'lucide-react';
import WidgetLauncher from './WidgetLauncher';

function getPositionStyle(position = 'bottom-right') {
  const base = { position: 'fixed', zIndex: 9999 };
  switch (position) {
    case 'top-left':
      return { ...base, top: 24, left: 24 };
    case 'top-right':
      return { ...base, top: 24, right: 24 };
    case 'bottom-left':
      return { ...base, bottom: 24, left: 24 };
    default:
      return { ...base, bottom: 24, right: 24 };
  }
}

/** Minimal launcher styles when mount fails before full theme CSS is injected. */
const fallbackLauncherCss = `
.aisw-launcher{display:flex;flex-direction:column;align-items:flex-end;gap:14px}
.aisw-launcher-tooltip{display:inline-block;max-width:min(320px,85vw);padding:14px 22px;border-radius:999px;background:#f1f3f5;color:#111827;font-size:15px;font-weight:500;line-height:1.35;text-align:center;box-shadow:0 10px 28px rgba(15,23,42,.14)}
.aisw-launcher-tooltip--error{background:#fef2f2;color:#991b1b}
.aisw-fab{width:56px;height:56px;border-radius:50%;border:none;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 10px 20px rgba(0,0,0,.16)}
`;

export default function WidgetBootError({ error, onRetry, position = 'bottom-right' }) {
  return (
    <div style={getPositionStyle(position)}>
      <style>{fallbackLauncherCss}</style>
      <WidgetLauncher
        ui={{ tooltip_show: true }}
        tooltipText={error}
        tooltipError
        onClick={onRetry}
        ariaLabel="Retry loading widget"
        icon={<RefreshCw size={22} />}
        fabClassName="aisw-fab--error-retry"
      />
    </div>
  );
}
