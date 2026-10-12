import React, { useEffect } from 'react';
import Layout from './components/layout/Layout';
import { useVisualViewportHeight } from './hooks/ui/useVisualViewportHeight';
import styles from './styles/App.module.css';
import { chatbot, theme, initialMessages } from './data/demoChatbot';

export default function App() {
  const viewportHeight = useVisualViewportHeight();
  const embedded = window.parent !== window && new URLSearchParams(window.location.search).get('chatWidget') === '1';

  useEffect(() => {
    if (embedded) window.parent.postMessage({ type: 'chatbot-widget:ready' }, '*');
  }, [embedded]);

  return (
    <div
      className={styles.app}
      dir={theme.rtl_mode ? 'rtl' : 'ltr'}
      style={{ '--chat-viewport-height': viewportHeight ? `${viewportHeight}px` : '100dvh' }}
    >
      <Layout
        ui={theme}
        chatbot={chatbot}
        initialMessages={initialMessages}
        embedded={embedded}
      />
    </div>
  );
}
