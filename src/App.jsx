import React from 'react';
import Layout from './components/layout/Layout';
import styles from './styles/App.module.css';
import { chatbot, theme, conversations, initialMessages } from './data/demoChatbot';

export default function App() {
  return (
    <div className={styles.app} dir={theme.rtl_mode ? 'rtl' : 'ltr'}>
      <Layout
        ui={theme}
        chatbot={chatbot}
        conversations={conversations}
        initialMessages={initialMessages}
      />
    </div>
  );
}
