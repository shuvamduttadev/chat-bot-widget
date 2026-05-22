import React, { useCallback, useEffect, useMemo } from 'react';
import Layout from './components/layout/Layout';
import { WidgetProvider } from './contexts/WidgetProvider';
import WidgetBootError from './components/common/WidgetBootError';
import { buildWidgetStyles } from './styles/buildWidgetStyles';
import { useApi } from './hooks/api/useApi';
import { mountWidget } from './services/widgetMount.service';

export default function App({ initialOptions = {}, styleContainer = null }) {
  const chatbotId = String(initialOptions.appId || '');

  const mountRequest = useCallback(
    ({ signal } = {}) => mountWidget(chatbotId, { signal }),
    [chatbotId]
  );

  const mount = useApi(mountRequest, {
    immediate: !!chatbotId,
    deps: [chatbotId],
  });

  const widgetData = mount.data;
  const ui = widgetData?.ui;

  const styles = useMemo(() => (ui ? buildWidgetStyles(ui) : ''), [ui]);

  useEffect(() => {
    if (!styles) return undefined;
    const styleId = 'aisw-styles';
    const target = styleContainer || document.head;
    let el = target.querySelector ? target.querySelector(`#${styleId}`) : null;
    if (!el) {
      el = document.createElement('style');
      el.id = styleId;
      target.appendChild(el);
    }
    el.textContent = styles;
  }, [styles, styleContainer]);

  if (!chatbotId) {
    console.error('[ChatBot] appId is required.');
    return null;
  }

  if (mount.isLoading) {
    return null;
  }

  if (mount.error) {
    return (
      <WidgetBootError
        error={mount.error}
        onRetry={() => mount.execute()}
        position={initialOptions.position}
      />
    );
  }

  if (!widgetData?.ui) {
    return null;
  }

  return (
    <WidgetProvider widgetData={widgetData} hostOptions={initialOptions}>
      <Layout />
    </WidgetProvider>
  );
}
