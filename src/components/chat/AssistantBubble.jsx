import React from 'react';
import { renderMarkdown, splitStreamingText } from '../../lib/markdown';
import styles from '../../styles/AssistantBubble.module.css';

const AssistantBubble = React.memo(function AssistantBubble({ msg, isPending }) {
  if (isPending && !msg.text?.trim()) {
    return (
      <div className={styles.typing} role="status">
        <span>Thinking...</span>
        <span className={styles.dots} aria-hidden="true">
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </span>
      </div>
    );
  }

  if (!msg.streaming) {
    return (
      <div
        className={styles.markdown}
        dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.text || '') }}
      />
    );
  }

  const { safe, unsafe } = splitStreamingText(msg.text || '');
  return (
    <div className={styles.markdown}>
      {safe && <div dangerouslySetInnerHTML={{ __html: renderMarkdown(safe) }} />}
      {unsafe && <span className={styles.streamingTail}>{unsafe}</span>}
    </div>
  );
});

export default AssistantBubble;
