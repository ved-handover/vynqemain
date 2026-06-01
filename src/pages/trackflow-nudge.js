(function () {
  'use strict';

  // ── Config ────────────────────────────────────────────────────────────────
  const BACKEND = 'http://localhost:3251'; 
  const RECONNECT_DELAY = 3000;
  const MAX_RECONNECTS = 10;

  // ── Get API key + session id ──────────────────────────────────────────────
  function getKey() {
    if (window.TF_NUDGE_KEY) return window.TF_NUDGE_KEY;
    const tag = document.querySelector('script[src*="track.js"]');
    if (tag) {
      try { return new URL(tag.src).searchParams.get('k'); } catch {}
    }
    return null;
  }

  function getSid() {
    return sessionStorage.getItem('tf_sid');
  }

  // ── Styles ────────────────────────────────────────────────────────────────
  const STYLES = `
    .tf-nudge-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 99999;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      pointer-events: none;
    }
    .tf-nudge-card {
      background: #0f172a; /* Deep slate premium look */
      color: #f8fafc;
      padding: 14px 18px;
      border-radius: 12px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
      max-width: 340px;
      display: flex;
      align-items: center;
      gap: 12px;
      transform: translateX(400px);
      opacity: 0;
      transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
      pointer-events: auto;
      border-left: 3px solid #64748b;
      margin-top: 10px;
    }
    .tf-nudge-card.visible {
      transform: translateX(0);
      opacity: 1;
    }
    .tf-nudge-card.high { border-left-color: #f43f5e; }
    .tf-nudge-card.medium { border-left-color: #3b82f6; }
    .tf-nudge-card.low { border-left-color: #10b981; }
    
    .tf-content {
      font-size: 12.5px;
      line-height: 1.4;
      font-weight: 500;
      letter-spacing: -0.01em;
      flex: 1;
    }
    .tf-close {
      cursor: pointer;
      opacity: 0.5;
      font-size: 16px;
      padding: 4px;
      transition: opacity 0.2s;
      line-height: 1;
    }
    .tf-close:hover { opacity: 1; }

    /* Demo badge */
    .tf-demo-badge {
      position: fixed;
      top: 12px;
      right: 12px;
      z-index: 99999;
      background: #0f172a;
      color: #94a3b8;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 5px 10px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .tf-demo-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #10b981;
      animation: tf-pulse 2s infinite;
    }
    @keyframes tf-pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }
  `;

  // ── Logic ─────────────────────────────────────────────────────────────────
  let reconnectCount = 0;
  let es = null;

  function reportOutcome(nudgeId, result) {
    try {
      navigator.sendBeacon(
        `${BACKEND}/nudge-outcome`,
        JSON.stringify({ nudge_id: nudgeId, result, ts: Date.now() })
      );
    } catch {}
  }

  function showNudge(payload) {
    if (!payload.message || Date.now() > payload.expires_ts) return;

    const container = document.querySelector('.tf-nudge-container');
    const card = document.createElement('div');
    card.className = `tf-nudge-card ${payload.priority || 'medium'}`;
    
    card.innerHTML = `
      <div class="tf-content">${payload.message}</div>
      <div class="tf-close" aria-label="Dismiss">✕</div>
    `;

    container.appendChild(card);
    
    // Animation trigger
    requestAnimationFrame(() => {
      card.classList.add('visible');
    });

    const dismiss = (outcome = true) => {
      card.classList.remove('visible');
      if (outcome) reportOutcome(payload.nudge_id, 'dismissed');
      setTimeout(() => card.remove(), 600);
    };

    card.querySelector('.tf-close').onclick = (e) => {
      e.stopPropagation();
      dismiss(true);
    };

    // Global click listener for "acted" status
    const actListener = () => {
        reportOutcome(payload.nudge_id, 'acted');
        dismiss(false);
        document.removeEventListener('click', actListener);
    };
    document.addEventListener('click', actListener, { once: true });

    // Auto-dismiss after reading time
    setTimeout(() => dismiss(false), 8500);
  }

  function connect() {
    const key = getKey();
    const sid = getSid();
    
    if (!key || !sid) {
      setTimeout(connect, 1000);
      return;
    }

    if (es) es.close();

    const url = `${BACKEND}/nudge-stream?k=${encodeURIComponent(key)}&sid=${encodeURIComponent(sid)}`;
    es = new EventSource(url);

    es.onmessage = (e) => {
      try {
        if (!e.data || e.data.startsWith(':')) return;
        const payload = JSON.parse(e.data);
        if (payload.nudge_id) showNudge(payload);
      } catch (err) {
        console.error('[TF] Stream error:', err);
      }
    };

    es.onerror = () => {
      es.close();
      if (reconnectCount < MAX_RECONNECTS) {
        reconnectCount++;
        setTimeout(connect, RECONNECT_DELAY * Math.min(reconnectCount, 4));
      }
    };

    es.onopen = () => {
      reconnectCount = 0;
      console.log('[TF] Concierge connected.');
    };
  }

  function init() {
    if (document.getElementById('tf-nudge-styles')) return;
    
    const styleTag = document.createElement('style');
    styleTag.id = 'tf-nudge-styles';
    styleTag.innerHTML = STYLES;
    document.head.appendChild(styleTag);

    const container = document.createElement('div');
    container.className = 'tf-nudge-container';
    document.body.appendChild(container);


    connect();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();