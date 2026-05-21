import React from 'react';
import { Home, MessageSquare } from 'lucide-react';

export default function BottomNav({ activeTab, onHome, onMessages }) {
  return (
    <div className="aisw-bottom-nav" role="navigation" aria-label="Navigation">
      <button
        type="button"
        className={`aisw-nav-btn${activeTab === 'home' ? ' is-active' : ''}`}
        onClick={onHome}
      >
        <Home size={18} />
        <span>Home</span>
      </button>
      <button
        type="button"
        className={`aisw-nav-btn${activeTab === 'messages' ? ' is-active' : ''}`}
        onClick={onMessages}
      >
        <MessageSquare size={18} />
        <span>Messages</span>
      </button>
    </div>
  );
}
