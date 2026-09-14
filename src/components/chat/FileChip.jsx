import React from 'react';
import { formatBytes } from '../../lib/format';
import { FILE_EXTENSIONS } from '../../config/constants';
import styles from '../../styles/FileChip.module.css';

export default function FileChip({ file }) {
  const isImage = FILE_EXTENSIONS.IMAGES.has((file.ext || '').toLowerCase());
  return (
    <div className={styles.chip}>
      {isImage && file.previewUrl ? (
        <img src={file.previewUrl} alt={file.name} className={styles.image} />
      ) : (
        <div className={styles.icon}>{(file.ext || 'file').toUpperCase()}</div>
      )}
      <div className={styles.info}>
        <span className={styles.name}>{file.name}</span>
        {file.size != null && (
          <span className={styles.size}>{formatBytes(file.size)}</span>
        )}
      </div>
    </div>
  );
}
