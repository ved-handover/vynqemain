(function () {
  'use strict';

  const BACKEND = 'http://localhost:3251'; 

  const STYLES = `
    .tf-nudge-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 10000;
      font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
      pointer-events: none;
    }
    .tf-nudge-card {
      background: #0f172a; /* Deep slate for a premium look */
      color: #f8fafc;
      padding: 14px 18px;
      border-radius: 12px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
      max-width: 340px;
      display: flex;
      align-items: center;
      gap: 12px;
      transform: translateX(400px);
      opacity: 0;
      transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
      pointer-events: auto;
      border-left: 3px solid #64748b;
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
    }
    .tf-close {
      margin-left: auto;
      cursor: pointer;
      opacity: 0.5;
      font-size: 16px;
      padding: 4px;
      transition: opacity 0.2s;
    }
    .tf-close:hover { opacity: 1; }
  `;

  function init() {
    const styleTag = document.createElement('style');
    styleTag.innerHTML = STYLES;
    document.head.appendChild(styleTag);

    const container = document.createElement('div');
    container.className = 'tf-nudge-container';
    document.body.appendChild(container);

    const sid = sessionStorage.getItem('tf_sid');
    if (!sid) return;

    const es = new EventSource(`${BACKEND}/nudge-stream?sid=${sid}`);

    es.onmessage = (e) => {
      const data = JSON.parse(e.data);
      const card = document.createElement('div');
      card.className = `tf-nudge-card ${data.priority || 'medium'}`;
      
      card.innerHTML = `
        <div class="tf-content">${data.message}</div>
        <div class="tf-close">✕</div>
      `;

      container.appendChild(card);
      
      // Animation trigger
      requestAnimationFrame(() => {
        card.classList.add('visible');
      });

      const close = () => {
        card.classList.remove('visible');
        setTimeout(() => card.remove(), 600);
      };

      card.querySelector('.tf-close').onclick = close;

      // Auto-dismiss logic (prolonged for reading length)
      setTimeout(close, 8500);
    };
  }

  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init);
})();