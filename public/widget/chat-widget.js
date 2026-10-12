(function () {
  'use strict';

  const script = document.currentScript;
  const chatUrl = script && script.getAttribute('data-chat-url');
  if (!chatUrl) {
    console.error('Chat widget: add data-chat-url to the script tag.');
    return;
  }

  let appUrl;
  try {
    appUrl = new URL(chatUrl, document.baseURI);
    if (!['http:', 'https:'].includes(appUrl.protocol)) throw new Error('Unsupported URL');
  } catch (error) {
    console.error('Chat widget: data-chat-url must be a valid HTTP or HTTPS URL.', error);
    return;
  }

  appUrl.searchParams.set('chatWidget', '1');
  const title = script.getAttribute('data-chat-title') || 'AI support chat';

  function mount() {
    if (document.getElementById('chatbot-widget-root')) return;

    const host = document.createElement('div');
    host.id = 'chatbot-widget-root';
    const shadow = host.attachShadow({ mode: 'open' });

    const visualViewport = window.visualViewport;
    let viewportFrame = 0;
    function updateViewport() {
      window.cancelAnimationFrame(viewportFrame);
      viewportFrame = window.requestAnimationFrame(() => {
        const visibleHeight = visualViewport?.height || window.innerHeight;
        const visibleBottom = (visualViewport?.offsetTop || 0) + visibleHeight;
        const bottomInset = Math.max(0, window.innerHeight - visibleBottom);
        host.style.setProperty('--chatbot-visible-height', `${visibleHeight}px`);
        host.style.setProperty('--chatbot-bottom-inset', `${bottomInset}px`);
      });
    }

    updateViewport();
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    visualViewport?.addEventListener('resize', updateViewport);
    visualViewport?.addEventListener('scroll', updateViewport);

    const style = document.createElement('style');
    style.textContent = `
      :host {
        position: fixed;
        inset: 0;
        z-index: 2147483647;
        pointer-events: none;
        font-family: system-ui, -apple-system, sans-serif;
      }
      *, *::before, *::after { box-sizing: border-box; }
      [hidden] { display: none !important; }
      .launcher {
        position: absolute;
        right: 20px;
        bottom: 20px;
        width: 58px;
        height: 58px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: #2563eb;
        color: #fff;
        box-shadow: 0 8px 28px rgba(15, 23, 42, 0.25);
        display: grid;
        place-items: center;
        cursor: pointer;
        pointer-events: auto;
      }
      .launcher:hover { background: #1d4ed8; }
      .launcher:focus-visible {
        outline: 3px solid #93c5fd;
        outline-offset: 3px;
      }
      .panel {
        position: absolute;
        right: 20px;
        bottom: calc(20px + var(--chatbot-bottom-inset, 0px));
        width: min(400px, calc(100vw - 32px));
        height: min(640px, calc(var(--chatbot-visible-height, 100dvh) - 32px));
        overflow: hidden;
        border-radius: 18px;
        background: #fff;
        box-shadow: 0 18px 48px rgba(15, 23, 42, 0.25);
        pointer-events: auto;
        transition: width 320ms cubic-bezier(0.22, 0.61, 0.36, 1),
          height 320ms cubic-bezier(0.22, 0.61, 0.36, 1),
          right 320ms cubic-bezier(0.22, 0.61, 0.36, 1),
          bottom 320ms cubic-bezier(0.22, 0.61, 0.36, 1),
          border-radius 320ms ease;
        transition: width 320ms cubic-bezier(0.22, 0.61, 0.36, 1),
          height 320ms cubic-bezier(0.22, 0.61, 0.36, 1),
          right 320ms cubic-bezier(0.22, 0.61, 0.36, 1),
          bottom 320ms cubic-bezier(0.22, 0.61, 0.36, 1),
          border-radius 320ms ease;
      }
      .panel.expanded {
        width: min(960px, calc(100vw - 32px));
        height: min(800px, calc(var(--chatbot-visible-height, 100dvh) - 32px));
      }
      iframe {
        display: block;
        width: 100%;
        height: 100%;
        border: 0;
        background: #fff;
      }
      .loading {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        background: #fff;
        color: #64748b;
        font-size: 14px;
      }
      .loadingSpinner {
        width: 32px;
        height: 32px;
        border: 3px solid #dbeafe;
        border-top-color: #2563eb;
        border-radius: 50%;
        animation: loadingSpin 0.8s linear infinite;
      }
      @keyframes loadingSpin {
        to { transform: rotate(360deg); }
      }
      @media (max-width: 480px) {
        .launcher { right: 16px; bottom: 16px; }
        .panel {
          right: 12px;
          bottom: calc(12px + var(--chatbot-bottom-inset, 0px));
          width: calc(100vw - 24px);
          height: min(640px, calc(var(--chatbot-visible-height, 100dvh) - 24px));
        }
        .panel.expanded {
          right: 0;
          bottom: var(--chatbot-bottom-inset, 0px);
          width: 100vw;
          height: var(--chatbot-visible-height, 100dvh);
          border-radius: 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .panel { transition: none; }
        .loadingSpinner { animation: none; }
      }
      @media (prefers-reduced-motion: reduce) {
        .panel { transition: none; }
      }
    `;

    const launcher = document.createElement('button');
    launcher.type = 'button';
    launcher.className = 'launcher';
    launcher.setAttribute('aria-label', `Open ${title}`);
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-controls', 'chatbot-widget-panel');
    launcher.innerHTML = '<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3H13a8.5 8.5 0 0 1 8 8v.5Z"/></svg>';

    const panel = document.createElement('div');
    panel.id = 'chatbot-widget-panel';
    panel.className = 'panel';
    panel.hidden = true;

    const iframe = document.createElement('iframe');
    iframe.title = title;
    iframe.setAttribute('allow', 'microphone; clipboard-write');
    const loading = document.createElement('div');
    loading.className = 'loading';
    loading.setAttribute('role', 'status');
    loading.innerHTML = '<span class="loadingSpinner" aria-hidden="true"></span><span>Loading chat...</span>';
    panel.append(iframe, loading);
    shadow.append(style, launcher, panel);
    document.body.appendChild(host);

    let loaded = false;
    function open() {
      if (!loaded) {
        iframe.src = appUrl.href;
        loaded = true;
      }
      panel.hidden = false;
      launcher.hidden = true;
      launcher.setAttribute('aria-expanded', 'true');
    }

    function close() {
      panel.hidden = true;
      launcher.hidden = false;
      launcher.setAttribute('aria-expanded', 'false');
      launcher.focus();
    }

    launcher.addEventListener('click', open);
    window.addEventListener('message', (event) => {
      if (event.source !== iframe.contentWindow || event.origin !== appUrl.origin) return;
      if (event.data?.type === 'chatbot-widget:ready') loading.hidden = true;
      if (event.data?.type === 'chatbot-widget:close') close();
      if (event.data?.type === 'chatbot-widget:expanded' && typeof event.data.expanded === 'boolean') {
        panel.classList.toggle('expanded', event.data.expanded);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
