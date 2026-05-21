import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function HomePrompt({ placeholder = 'Send us a message', onClick }) {
  return (
    <button
      type="button"
      className="aisw-home-prompt"
      aria-label={placeholder}
      onClick={onClick}
    >
      <span className="aisw-home-prompt-placeholder" aria-hidden="true">
        {placeholder}
      </span>
      <span className="aisw-home-prompt-action" aria-hidden="true">
        <ArrowRight size={18} />
      </span>
    </button>
  );
}
