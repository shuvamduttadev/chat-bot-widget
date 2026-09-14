import React from 'react';
import Layout from './components/layout/Layout';
import { useVisualViewportHeight } from './hooks/ui/useVisualViewportHeight';
import styles from './styles/App.module.css';
import { chatbot, theme, conversations, initialMessages } from './data/demoChatbot';

export default function App() {
  const viewportHeight = useVisualViewportHeight();

  return (
    <div
      className={styles.app}
      dir={theme.rtl_mode ? 'rtl' : 'ltr'}
      style={{ '--chat-viewport-height': viewportHeight ? `${viewportHeight}px` : '100dvh' }}
    >
      <Layout
        ui={theme}
        chatbot={chatbot}
        conversations={conversations}
        initialMessages={initialMessages}
      />
    </div>
  );
}
