import React from 'react';
import { MessagesSquare } from 'lucide-react';
import {
  shouldShowLauncherTooltip,
  getLauncherTooltipText,
} from '../../utils/widgetUiHelpers';

export default function WidgetLauncher({
  ui,
  onClick,
  icon,
  ariaLabel = 'Open chat',
  tooltipText,
  tooltipError = false,
  fabClassName = '',
}) {
  const showTooltip = shouldShowLauncherTooltip(ui, tooltipText);
  const message = getLauncherTooltipText(ui, tooltipText);

  return (
    <div className="aisw-launcher">
      {showTooltip && (
        <div
          className={[
            'aisw-launcher-tooltip',
            tooltipError ? 'aisw-launcher-tooltip--error' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          role="status"
        >
          {message}
        </div>
      )}
      <button
        type="button"
        className={['aisw-fab', fabClassName].filter(Boolean).join(' ')}
        aria-label={ariaLabel}
        onClick={onClick}
      >
        {icon ?? <MessagesSquare size={22} />}
      </button>
    </div>
  );
}
