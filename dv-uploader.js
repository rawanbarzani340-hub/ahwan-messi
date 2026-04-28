/* ============================================================
   dv-uploader.js — DIGIVAULT Upload System v1.0
   Depends on: firebase.js (must be loaded first)
   Exposes:    window.DVUploader
   Usage:      DVUploader.mount('#my-container')
   ============================================================ */

(function (global) {
  'use strict';

  /* ── Constants ─────────────────────────────────────────── */
  const ACCEPTED_TYPES = ['image/jpeg','image/png','image/gif','image/webp','image/svg+xml',
                          'video/mp4','video/webm','video/ogg','video/quicktime'];
  const MAX_FILE_SIZE  = 200 * 1024 * 1024; // 200 MB
  const COLLECTION     = 'uploads';
  const UPLOAD_COOLDOWN_MS = 3000;
  const PERF = global.DVPerf || null;

  /* ── Inject Styles ─────────────────────────────────────── */
  function injectStyles() {
    if (document.getElementById('dv-uploader-styles')) return;
    const style = document.createElement('style');
    style.id = 'dv-uploader-styles';
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');

      :root {
        --dv-bg:        #0a0a0b;
        --dv-surface:   #111114;
        --dv-border:    #222228;
        --dv-border-hi: #3a3a44;
        --dv-accent:    #f0a500;
        --dv-accent2:   #ff6b35;
        --dv-text:      #e8e8ec;
        --dv-muted:     #6b6b7a;
        --dv-danger:    #e05252;
        --dv-success:   #4ecb8d;
        --dv-radius:    12px;
        --dv-font:      'Syne', sans-serif;
        --dv-mono:      'DM Mono', monospace;
      }

      .dv-wrap * { box-sizing: border-box; margin: 0; padding: 0; }

      .dv-wrap {
        font-family: var(--dv-font);
        background: var(--dv-bg);
        color: var(--dv-text);
        padding: 32px 24px;
        min-height: 100%;
        position: relative;
      }

      /* ── Header ── */
      .dv-header {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        margin-bottom: 32px;
        flex-wrap: wrap;
        gap: 12px;
      }
      .dv-title {
        font-size: 28px;
        font-weight: 800;
        letter-spacing: -0.5px;
        line-height: 1;
      }
      .dv-title span {
        background: linear-gradient(135deg, var(--dv-accent), var(--dv-accent2));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
      .dv-subtitle {
        font-family: var(--dv-mono);
        font-size: 12px;
        color: var(--dv-muted);
        margin-top: 6px;
        letter-spacing: 0.04em;
      }
      .dv-auth-badge {
        font-family: var(--dv-mono);
        font-size: 11px;
        color: var(--dv-muted);
        background: var(--dv-surface);
        border: 1px solid var(--dv-border);
        border-radius: 20px;
        padding: 6px 14px;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .dv-auth-badge .dot {
        width: 7px; height: 7px;
        border-radius: 50%;
        background: var(--dv-muted);
        flex-shrink: 0;
      }
      .dv-auth-badge.signed-in .dot { background: var(--dv-success); box-shadow: 0 0 6px var(--dv-success); }

      /* ── Drop Zone ── */
      .dv-dropzone {
        border: 2px dashed var(--dv-border);
        border-radius: var(--dv-radius);
        background: var(--dv-surface);
        padding: 52px 32px;
        text-align: center;
        cursor: pointer;
        transition: border-color 0.2s, background 0.2s, transform 0.15s;
        position: relative;
        overflow: hidden;
        margin-bottom: 28px;
      }
      .dv-dropzone::before {
        content: '';
        position: absolute;
        inset: 0;
        background: radial-gradient(ellipse at 50% 0%, rgba(240,165,0,0.06) 0%, transparent 70%);
        pointer-events: none;
      }
      .dv-dropzone:hover,
      .dv-dropzone.dragover {
        border-color: var(--dv-accent);
        background: #131310;
        transform: translateY(-1px);
      }
      .dv-dropzone.dragover { border-style: solid; }

      .dv-drop-icon {
        width: 56px; height: 56px;
        margin: 0 auto 18px;
        background: linear-gradient(135deg, rgba(240,165,0,0.15), rgba(255,107,53,0.1));
        border: 1px solid rgba(240,165,0,0.25);
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        transition: transform 0.2s;
      }
      .dv-dropzone:hover .dv-drop-icon,
      .dv-dropzone.dragover .dv-drop-icon { transform: scale(1.1) rotate(-4deg); }

      .dv-drop-title {
        font-size: 17px;
        font-weight: 700;
        margin-bottom: 8px;
        color: var(--dv-text);
      }
      .dv-drop-hint {
        font-family: var(--dv-mono);
        font-size: 12px;
        color: var(--dv-muted);
        line-height: 1.7;
      }
      .dv-drop-hint b {
        color: var(--dv-accent);
        font-weight: 500;
      }

      #dv-file-input { display: none; }

      /* ── Preview Card ── */
      .dv-preview-card {
        display: none;
        background: var(--dv-surface);
        border: 1px solid var(--dv-border);
        border-radius: var(--dv-radius);
        overflow: hidden;
        margin-bottom: 16px;
        animation: dvSlideIn 0.25s ease;
      }
      .dv-preview-card.visible { display: block; }

      @keyframes dvSlideIn {
        from { opacity: 0; transform: translateY(8px); }
        to   { opacity: 1; transform: translateY(0); }
      }

      .dv-preview-media {
        width: 100%;
        max-height: 280px;
        object-fit: contain;
        background: #080808;
        display: block;
      }
      .dv-preview-info {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 18px;
        gap: 12px;
        flex-wrap: wrap;
      }
      .dv-file-meta { flex: 1; min-width: 0; }
      .dv-file-name {
        font-weight: 600;
        font-size: 14px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .dv-file-size {
        font-family: var(--dv-mono);
        font-size: 11px;
        color: var(--dv-muted);
        margin-top: 3px;
      }
      .dv-badge {
        font-family: var(--dv-mono);
        font-size: 10px;
        padding: 4px 10px;
        border-radius: 20px;
        font-weight: 500;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        flex-shrink: 0;
      }
      .dv-badge.image { background: rgba(78,203,141,0.15); color: var(--dv-success); border: 1px solid rgba(78,203,141,0.3); }
      .dv-badge.video { background: rgba(240,165,0,0.12); color: var(--dv-accent);   border: 1px solid rgba(240,165,0,0.25); }

      .dv-btn-clear {
        background: transparent;
        border: 1px solid var(--dv-border);
        color: var(--dv-muted);
        border-radius: 8px;
        padding: 7px 14px;
        font-family: var(--dv-mono);
        font-size: 11px;
        cursor: pointer;
        transition: all 0.15s;
        flex-shrink: 0;
      }
      .dv-btn-clear:hover { border-color: var(--dv-danger); color: var(--dv-danger); }

      /* ── Progress ── */
      .dv-progress-wrap {
        display: none;
        background: var(--dv-surface);
        border: 1px solid var(--dv-border);
        border-radius: var(--dv-radius);
        padding: 18px 20px;
        margin-bottom: 16px;
        animation: dvSlideIn 0.2s ease;
      }
      .dv-progress-wrap.visible { display: block; }

      .dv-progress-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
      }
      .dv-progress-label {
        font-family: var(--dv-mono);
        font-size: 12px;
        color: var(--dv-muted);
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .dv-progress-label .spinner {
        width: 12px; height: 12px;
        border: 2px solid rgba(240,165,0,0.3);
        border-top-color: var(--dv-accent);
        border-radius: 50%;
        animation: dvSpin 0.7s linear infinite;
      }
      @keyframes dvSpin { to { transform: rotate(360deg); } }

      .dv-progress-pct {
        font-family: var(--dv-mono);
        font-size: 18px;
        font-weight: 500;
        color: var(--dv-accent);
      }
      .dv-progress-track {
        height: 6px;
        background: var(--dv-border);
        border-radius: 99px;
        overflow: hidden;
      }
      .dv-progress-bar {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, var(--dv-accent), var(--dv-accent2));
        border-radius: 99px;
        transition: width 0.2s ease;
        box-shadow: 0 0 12px rgba(240,165,0,0.4);
      }

      /* ── Action Buttons ── */
      .dv-actions {
        display: flex;
        gap: 10px;
        margin-bottom: 32px;
        flex-wrap: wrap;
      }
      .dv-btn {
        flex: 1;
        min-width: 120px;
        padding: 13px 20px;
        border-radius: var(--dv-radius);
        font-family: var(--dv-font);
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
        border: none;
        transition: all 0.15s;
        letter-spacing: 0.01em;
      }
      .dv-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none !important; }

      .dv-btn-upload {
        background: linear-gradient(135deg, var(--dv-accent), var(--dv-accent2));
        color: #000;
        box-shadow: 0 4px 20px rgba(240,165,0,0.3);
      }
      .dv-btn-upload:not(:disabled):hover {
        transform: translateY(-1px);
        box-shadow: 0 6px 24px rgba(240,165,0,0.45);
      }
      .dv-btn-upload:not(:disabled):active { transform: translateY(0); }

      .dv-btn-cancel {
        background: transparent;
        color: var(--dv-muted);
        border: 1px solid var(--dv-border);
      }
      .dv-btn-cancel:not(:disabled):hover { border-color: var(--dv-danger); color: var(--dv-danger); }

      /* ── Toast ── */
      .dv-toast-stack {
        position: fixed;
        bottom: 24px;
        right: 24px;
        display: flex;
        flex-direction: column-reverse;
        gap: 10px;
        z-index: 9999;
        pointer-events: none;
      }
      .dv-toast {
        font-family: var(--dv-mono);
        font-size: 12px;
        padding: 12px 18px;
        border-radius: 10px;
        border-left: 3px solid;
        background: #1a1a1f;
        color: var(--dv-text);
        max-width: 320px;
        pointer-events: auto;
        animation: dvToastIn 0.25s ease;
        box-shadow: 0 8px 32px rgba(0,0,0,0.5);
      }
      .dv-toast.success { border-color: var(--dv-success); }
      .dv-toast.error   { border-color: var(--dv-danger); }
      .dv-toast.info    { border-color: var(--dv-accent); }
      @keyframes dvToastIn {
        from { opacity: 0; transform: translateX(20px); }
        to   { opacity: 1; transform: translateX(0); }
      }
      @keyframes dvToastOut {
        to { opacity: 0; transform: translateX(20px); }
      }

      /* ── File Gallery ── */
      .dv-gallery-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 16px;
        flex-wrap: wrap;
        gap: 8px;
      }
      .dv-gallery-title {
        font-size: 14px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: var(--dv-muted);
      }
      .dv-gallery-count {
        font-family: var(--dv-mono);
        font-size: 11px;
        color: var(--dv-accent);
        background: rgba(240,165,0,0.1);
        border: 1px solid rgba(240,165,0,0.2);
        border-radius: 20px;
        padding: 3px 10px;
      }

      .dv-gallery {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 14px;
      }

      .dv-gallery-empty {
        grid-column: 1 / -1;
        text-align: center;
        padding: 40px;
        font-family: var(--dv-mono);
        font-size: 12px;
        color: var(--dv-muted);
        border: 1px dashed var(--dv-border);
        border-radius: var(--dv-radius);
      }

      .dv-gallery-item {
        background: var(--dv-surface);
        border: 1px solid var(--dv-border);
        border-radius: var(--dv-radius);
        overflow: hidden;
        position: relative;
        animation: dvSlideIn 0.25s ease;
        transition: border-color 0.2s, transform 0.15s;
      }
      .dv-gallery-item:hover {
        border-color: var(--dv-border-hi);
        transform: translateY(-2px);
      }
      .dv-gallery-item:hover .dv-item-overlay { opacity: 1; }

      .dv-item-thumb {
        width: 100%;
        aspect-ratio: 16/10;
        object-fit: cover;
        display: block;
        background: #0d0d0e;
      }
      .dv-item-thumb.video-thumb {
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32px;
      }

      .dv-item-overlay {
        position: absolute;
        top: 0; left: 0; right: 0;
        padding: 8px;
        display: flex;
        justify-content: flex-end;
        gap: 6px;
        opacity: 0;
        transition: opacity 0.2s;
        background: linear-gradient(to bottom, rgba(0,0,0,0.6), transparent);
      }
      .dv-item-btn {
        width: 30px; height: 30px;
        border-radius: 8px;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        transition: all 0.15s;
        backdrop-filter: blur(6px);
      }
      .dv-item-btn.copy  { background: rgba(240,165,0,0.25); color: var(--dv-accent); }
      .dv-item-btn.copy:hover  { background: var(--dv-accent); color: #000; }
      .dv-item-btn.del   { background: rgba(224,82,82,0.2); color: var(--dv-danger); }
      .dv-item-btn.del:hover   { background: var(--dv-danger); color: #fff; }
      .dv-item-btn.view  { background: rgba(255,255,255,0.1); color: var(--dv-text); }
      .dv-item-btn.view:hover  { background: rgba(255,255,255,0.25); }

      .dv-item-info {
        padding: 10px 12px;
        border-top: 1px solid var(--dv-border);
      }
      .dv-item-name {
        font-size: 12px;
        font-weight: 600;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-bottom: 3px;
      }
      .dv-item-date {
        font-family: var(--dv-mono);
        font-size: 10px;
        color: var(--dv-muted);
      }

      /* ── Lightbox ── */
      .dv-lightbox {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.88);
        z-index: 99999;
        align-items: center;
        justify-content: center;
        padding: 24px;
        backdrop-filter: blur(8px);
        animation: dvFadeIn 0.2s ease;
      }
      .dv-lightbox.open { display: flex; }
      @keyframes dvFadeIn { from { opacity: 0; } to { opacity: 1; } }

      .dv-lightbox-inner {
        max-width: 90vw;
        max-height: 90vh;
        position: relative;
      }
      .dv-lightbox-media {
        display: block;
        max-width: 100%;
        max-height: 85vh;
        border-radius: var(--dv-radius);
        box-shadow: 0 24px 80px rgba(0,0,0,0.7);
      }
      .dv-lightbox-close {
        position: fixed;
        top: 20px;
        right: 20px;
        width: 40px; height: 40px;
        background: rgba(255,255,255,0.1);
        border: 1px solid rgba(255,255,255,0.15);
        color: var(--dv-text);
        border-radius: 10px;
        font-size: 20px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.15s;
      }
      .dv-lightbox-close:hover { background: rgba(255,255,255,0.2); }

      /* ── Confirm Dialog ── */
      .dv-confirm-overlay {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.7);
        z-index: 99998;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(4px);
      }
      .dv-confirm-overlay.open { display: flex; }
      .dv-confirm-box {
        background: #16161a;
        border: 1px solid var(--dv-border-hi);
        border-radius: 16px;
        padding: 28px 32px;
        max-width: 360px;
        width: 90%;
        box-shadow: 0 20px 60px rgba(0,0,0,0.6);
        animation: dvSlideIn 0.2s ease;
      }
      .dv-confirm-title {
        font-size: 17px;
        font-weight: 700;
        margin-bottom: 10px;
        color: var(--dv-danger);
      }
      .dv-confirm-body {
        font-family: var(--dv-mono);
        font-size: 12px;
        color: var(--dv-muted);
        line-height: 1.7;
        margin-bottom: 24px;
      }
      .dv-confirm-btns { display: flex; gap: 10px; }
      .dv-confirm-btns .dv-btn {
        flex: 1;
        padding: 11px 16px;
        font-size: 13px;
      }
      .dv-btn-danger {
        background: var(--dv-danger);
        color: #fff;
      }
      .dv-btn-danger:hover { background: #c94444; }

      /* ── URL Result ── */
      .dv-result {
        display: none;
        background: var(--dv-surface);
        border: 1px solid rgba(78,203,141,0.3);
        border-radius: var(--dv-radius);
        padding: 14px 18px;
        margin-bottom: 16px;
        animation: dvSlideIn 0.2s ease;
        gap: 10px;
        flex-wrap: wrap;
        align-items: center;
      }
      .dv-result.visible { display: flex; }
      .dv-result-label {
        font-family: var(--dv-mono);
        font-size: 11px;
        color: var(--dv-success);
        letter-spacing: 0.05em;
        text-transform: uppercase;
        flex-shrink: 0;
      }
      .dv-result-url {
        font-family: var(--dv-mono);
        font-size: 11px;
        color: var(--dv-muted);
        flex: 1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
      }
      .dv-result-copy {
        flex-shrink: 0;
        background: rgba(78,203,141,0.15);
        color: var(--dv-success);
        border: 1px solid rgba(78,203,141,0.3);
        border-radius: 8px;
        padding: 6px 12px;
        font-family: var(--dv-mono);
        font-size: 11px;
        cursor: pointer;
        transition: all 0.15s;
      }
      .dv-result-copy:hover { background: var(--dv-success); color: #000; }

      /* ── Divider ── */
      .dv-divider {
        height: 1px;
        background: var(--dv-border);
        margin: 28px 0;
      }

      /* ── Responsive ── */
      @media (max-width: 500px) {
        .dv-wrap { padding: 20px 16px; }
        .dv-gallery { grid-template-columns: repeat(2, 1fr); gap: 10px; }
        .dv-btn { font-size: 13px; }
        .dv-dropzone { padding: 36px 20px; }
        .dv-title { font-size: 22px; }
        .dv-actions { flex-direction: column; }
        .dv-btn { min-width: unset; }
      }
    `;
    document.head.appendChild(style);
  }

  /* ── Utilities ─────────────────────────────────────────── */
  function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024, sizes = ['B','KB','MB','GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  function formatDate(ts) {
    if (!ts) return '';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function sanitizeFileName(name) {
    return name.replace(/[^a-zA-Z0-9._-]/g, '_');
  }

  let toastContainer = null;
  function toast(msg, type = 'info', duration = 4000) {
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.className = 'dv-toast-stack';
      document.body.appendChild(toastContainer);
    }
    const el = document.createElement('div');
    el.className = `dv-toast ${type}`;
    el.textContent = msg;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.animation = 'dvToastOut 0.25s ease forwards';
      setTimeout(() => el.remove(), 260);
    }, duration);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => toast('URL copied!', 'success'))
        .catch(() => fallbackCopy(text));
    } else { fallbackCopy(text); }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast('URL copied!', 'success'); } catch { toast('Copy failed', 'error'); }
    document.body.removeChild(ta);
  }

  /* ── Core Class ────────────────────────────────────────── */
  class DVUploaderWidget {
    constructor(container, options = {}) {
      this.container  = typeof container === 'string' ? document.querySelector(container) : container;
      this.options    = Object.assign({ collection: COLLECTION }, options);
      this.file       = null;
      this.preparedMedia = null;
      this.uploadTask = null;
      this.uploads    = [];
      this.lastUploadAt = 0;
      this._pendingDeleteId   = null;
      this._pendingDeleteData = null;
      this._unsubscribe = null;

      injectStyles();
      this._buildDOM();
      this._bindEvents();
      this._watchAuth();
    }

    /* ── DOM Construction ─────────────────────────────── */
    _buildDOM() {
      this.container.innerHTML = '';

      this.root = document.createElement('div');
      this.root.className = 'dv-wrap';
      this.root.innerHTML = `
        <!-- Header -->
        <div class="dv-header">
          <div>
            <div class="dv-title">DIGI<span>VAULT</span></div>
            <div class="dv-subtitle">// secure file storage system</div>
          </div>
          <div class="dv-auth-badge" id="dv-auth-badge">
            <span class="dot"></span>
            <span id="dv-auth-label">not signed in</span>
          </div>
        </div>

        <!-- Drop Zone -->
        <div class="dv-dropzone" id="dv-dropzone" role="button" tabindex="0" aria-label="Upload files">
          <input type="file" id="dv-file-input" accept="${ACCEPTED_TYPES.join(',')}" />
          <div class="dv-drop-icon">⬆</div>
          <div class="dv-drop-title">Drop files here</div>
          <div class="dv-drop-hint">
            or <b>click to browse</b><br>
            Images &amp; Videos · Max <b>${formatBytes(MAX_FILE_SIZE)}</b>
          </div>
        </div>

        <!-- Preview Card -->
        <div class="dv-preview-card" id="dv-preview-card">
          <div id="dv-preview-media-wrap"></div>
          <div class="dv-preview-info">
            <div class="dv-file-meta">
              <div class="dv-file-name" id="dv-file-name"></div>
              <div class="dv-file-size" id="dv-file-size"></div>
              <div class="dv-file-size" id="dv-file-status"></div>
            </div>
            <span class="dv-badge" id="dv-file-badge"></span>
            <button class="dv-btn-clear" id="dv-btn-clear">✕ Clear</button>
          </div>
        </div>

        <!-- Progress -->
        <div class="dv-progress-wrap" id="dv-progress-wrap">
          <div class="dv-progress-header">
            <div class="dv-progress-label">
              <span class="spinner"></span>
              <span id="dv-progress-status">Uploading…</span>
            </div>
            <div class="dv-progress-pct" id="dv-progress-pct">0%</div>
          </div>
          <div class="dv-progress-track">
            <div class="dv-progress-bar" id="dv-progress-bar"></div>
          </div>
        </div>

        <!-- URL Result -->
        <div class="dv-result" id="dv-result">
          <span class="dv-result-label">✓ Live URL</span>
          <span class="dv-result-url" id="dv-result-url"></span>
          <button class="dv-result-copy" id="dv-result-copy">Copy</button>
        </div>

        <!-- Action Buttons -->
        <div class="dv-actions">
          <button class="dv-btn dv-btn-upload" id="dv-btn-upload" disabled>Upload File</button>
          <button class="dv-btn dv-btn-cancel" id="dv-btn-cancel" style="display:none">Cancel</button>
        </div>

        <div class="dv-divider"></div>

        <!-- Gallery -->
        <div class="dv-gallery-header">
          <div class="dv-gallery-title">Uploaded Files</div>
          <div class="dv-gallery-count" id="dv-gallery-count">0 files</div>
        </div>
        <div class="dv-gallery" id="dv-gallery">
          <div class="dv-gallery-empty">No files yet. Upload something!</div>
        </div>

        <!-- Lightbox -->
        <div class="dv-lightbox" id="dv-lightbox" role="dialog" aria-modal="true">
          <div class="dv-lightbox-inner" id="dv-lightbox-inner"></div>
          <button class="dv-lightbox-close" id="dv-lightbox-close" aria-label="Close">✕</button>
        </div>

        <!-- Confirm Dialog -->
        <div class="dv-confirm-overlay" id="dv-confirm-overlay" role="dialog" aria-modal="true">
          <div class="dv-confirm-box">
            <div class="dv-confirm-title">Delete File?</div>
            <div class="dv-confirm-body" id="dv-confirm-body"></div>
            <div class="dv-confirm-btns">
              <button class="dv-btn dv-btn-cancel" id="dv-confirm-cancel">Keep It</button>
              <button class="dv-btn dv-btn-danger" id="dv-confirm-ok">Delete</button>
            </div>
          </div>
        </div>
      `;

      this.container.appendChild(this.root);

      /* Shorthand refs */
      const q = id => this.root.querySelector('#' + id);
      this.elDropzone      = q('dv-dropzone');
      this.elFileInput     = q('dv-file-input');
      this.elPreviewCard   = q('dv-preview-card');
      this.elPreviewWrap   = q('dv-preview-media-wrap');
      this.elFileName      = q('dv-file-name');
      this.elFileSize      = q('dv-file-size');
      this.elFileStatus    = q('dv-file-status');
      this.elFileBadge     = q('dv-file-badge');
      this.elBtnClear      = q('dv-btn-clear');
      this.elProgressWrap  = q('dv-progress-wrap');
      this.elProgressBar   = q('dv-progress-bar');
      this.elProgressPct   = q('dv-progress-pct');
      this.elProgressStatus= q('dv-progress-status');
      this.elResult        = q('dv-result');
      this.elResultUrl     = q('dv-result-url');
      this.elResultCopy    = q('dv-result-copy');
      this.elBtnUpload     = q('dv-btn-upload');
      this.elBtnCancel     = q('dv-btn-cancel');
      this.elGallery       = q('dv-gallery');
      this.elGalleryCount  = q('dv-gallery-count');
      this.elLightbox      = q('dv-lightbox');
      this.elLightboxInner = q('dv-lightbox-inner');
      this.elLightboxClose = q('dv-lightbox-close');
      this.elConfirmOvr    = q('dv-confirm-overlay');
      this.elConfirmBody   = q('dv-confirm-body');
      this.elConfirmOk     = q('dv-confirm-ok');
      this.elConfirmCancel = q('dv-confirm-cancel');
      this.elAuthBadge     = q('dv-auth-badge');
      this.elAuthLabel     = q('dv-auth-label');
    }

    /* ── Event Binding ──────────────────────────────────── */
    _bindEvents() {
      /* Dropzone click */
      this.elDropzone.addEventListener('click', () => this.elFileInput.click());
      this.elDropzone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') this.elFileInput.click(); });

      /* File input */
      this.elFileInput.addEventListener('change', e => {
        if (e.target.files[0]) this._setFile(e.target.files[0]).catch(err => {
          toast(err.message || 'Failed to prepare file.', 'error');
          this._clearFile();
        });
      });

      /* Drag & drop */
      this.elDropzone.addEventListener('dragover', e => {
        e.preventDefault();
        this.elDropzone.classList.add('dragover');
      });
      this.elDropzone.addEventListener('dragleave', e => {
        if (!this.elDropzone.contains(e.relatedTarget))
          this.elDropzone.classList.remove('dragover');
      });
      this.elDropzone.addEventListener('drop', e => {
        e.preventDefault();
        this.elDropzone.classList.remove('dragover');
        const f = e.dataTransfer.files[0];
        if (f) this._setFile(f).catch(err => {
          toast(err.message || 'Failed to prepare file.', 'error');
          this._clearFile();
        });
      });

      /* Buttons */
      this.elBtnClear.addEventListener('click', () => this._clearFile());
      this.elBtnUpload.addEventListener('click', () => this._startUpload());
      this.elBtnCancel.addEventListener('click', () => this._cancelUpload());
      this.elResultCopy.addEventListener('click', () => copyToClipboard(this.elResultUrl.textContent));

      /* Lightbox close */
      this.elLightboxClose.addEventListener('click', () => this._closeLightbox());
      this.elLightbox.addEventListener('click', e => { if (e.target === this.elLightbox) this._closeLightbox(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') { this._closeLightbox(); this._closeConfirm(); } });

      /* Confirm dialog */
      this.elConfirmOk.addEventListener('click', () => this._doDelete());
      this.elConfirmCancel.addEventListener('click', () => this._closeConfirm());
      this.elConfirmOvr.addEventListener('click', e => { if (e.target === this.elConfirmOvr) this._closeConfirm(); });
      global.addEventListener('pagehide', () => {
        if (this._unsubscribe) {
          this._unsubscribe();
          this._unsubscribe = null;
        }
      });
    }

    /* ── Auth Watcher ───────────────────────────────────── */
    _watchAuth() {
      if (!window.DVAuth) { this._setAuthUI(null); return; }
      window.DVAuth.onAuthStateChanged(user => {
        this._setAuthUI(user);
        if (this._unsubscribe) { this._unsubscribe(); this._unsubscribe = null; }
        if (user) this._subscribeGallery(user.uid);
        else this._renderGallery([]);
      });
    }

    _setAuthUI(user) {
      if (user) {
        this.elAuthBadge.classList.add('signed-in');
        const email = user.email || user.uid;
        this.elAuthLabel.textContent = email.length > 22 ? email.slice(0, 20) + '…' : email;
      } else {
        this.elAuthBadge.classList.remove('signed-in');
        this.elAuthLabel.textContent = 'not signed in';
      }
    }

    /* ── Gallery Subscription ───────────────────────────── */
    _subscribeGallery(userId) {
      if (!window.DVDB) return;
      try {
        this._unsubscribe = window.DVDB
          .collection(this.options.collection)
          .where('userId', '==', userId)
          .orderBy('createdAt', 'desc')
          .limit(24)
          .onSnapshot(
            snap => {
              this.uploads = snap.docs.map(d => ({ id: d.id, ...d.data() }));
              this._renderGallery(this.uploads);
            },
            err => {
              if (err.code !== 'permission-denied') console.warn('[DV] gallery:', err.message);
            }
          );
      } catch (e) { console.warn('[DV] gallery subscribe:', e.message); }
    }

    /* ── File Selection ─────────────────────────────────── */
    async _setFile(file) {
      if (!PERF) throw new Error('DVPerf is required before the uploader can prepare media.');
      if (!ACCEPTED_TYPES.includes(file.type)) throw new Error('Unsupported file type: ' + file.type);
      if (file.size > MAX_FILE_SIZE) {
        throw new Error(`File too large (${formatBytes(file.size)}). Max ${formatBytes(MAX_FILE_SIZE)}.`);
      }

      this._clearResult();
      this.file = file;
      this.elPreviewCard.classList.add('visible');
      this.elBtnUpload.disabled = true;
      this.elFileName.textContent = file.name;
      this.elFileSize.textContent = formatBytes(file.size);
      this.elFileStatus.textContent = 'Optimizing media for faster delivery...';

      if (this.preparedMedia) PERF.revokePreparedMedia(this.preparedMedia);

      const isVideo = file.type.startsWith('video/');
      const prepared = isVideo
        ? await PERF.optimizeVideo(file, { preset: 'balanced' })
        : await PERF.optimizeImage(file, { preset: 'balanced' });
      this.preparedMedia = prepared;

      /* Show preview */
      this.elPreviewWrap.innerHTML = '';
      if (isVideo) {
        const vid = document.createElement('video');
        vid.className = 'dv-preview-media';
        vid.controls = true;
        vid.preload = 'metadata';
        vid.playsInline = true;
        vid.setAttribute('playsinline', 'true');
        vid.src = prepared.previewUrl;
        this.elPreviewWrap.appendChild(vid);
      } else {
        const img = document.createElement('img');
        img.className = 'dv-preview-media';
        img.alt = file.name;
        img.src = prepared.previewUrl;
        this.elPreviewWrap.appendChild(img);
      }

      this.elFileName.textContent = file.name;
      this.elFileSize.textContent = prepared.percentSaved > 0
        ? `${formatBytes(prepared.bytesBefore)} -> ${formatBytes(prepared.bytesAfter)} (${prepared.percentSaved}% saved)`
        : `${formatBytes(prepared.bytesAfter)} optimized`;
      this.elFileStatus.textContent = prepared.warnings.length
        ? prepared.warnings[0]
        : (isVideo ? `Ready in ${Math.round(prepared.duration || 0)}s | ${prepared.width}x${prepared.height}` : `Ready at ${prepared.width}x${prepared.height}`);
      this.elFileBadge.textContent = isVideo ? '▶ Video' : '⬛ Image';
      this.elFileBadge.className = 'dv-badge ' + (isVideo ? 'video' : 'image');

      this.elPreviewCard.classList.add('visible');
      this.elBtnUpload.disabled = false;
    }

    _clearFile() {
      if (this.preparedMedia && PERF) PERF.revokePreparedMedia(this.preparedMedia);
      this.file = null;
      this.preparedMedia = null;
      this.elFileInput.value = '';
      this.elPreviewCard.classList.remove('visible');
      this.elPreviewWrap.innerHTML = '';
      this.elFileName.textContent = '';
      this.elFileSize.textContent = '';
      this.elFileStatus.textContent = '';
      this.elBtnUpload.disabled = true;
      this._clearResult();
    }

    _clearResult() {
      this.elResult.classList.remove('visible');
      this.elResultUrl.textContent = '';
    }

    /* ── Upload ─────────────────────────────────────────── */
    async _startUpload() {
      const user = window.DVAuth ? window.DVAuth.currentUser : null;
      if (!user)  { toast('You must be signed in to upload.', 'error'); return; }
      if (!this.file || !this.preparedMedia) { toast('No file selected.', 'error'); return; }
      if (!window.DVStorage || !PERF) { toast('Firebase Storage not available.', 'error'); return; }
      if ((Date.now() - this.lastUploadAt) < UPLOAD_COOLDOWN_MS) {
        toast('Please wait a moment before uploading again.', 'info');
        return;
      }

      const originalFile = this.file;
      const prepared = this.preparedMedia;
      const outputBlob = prepared.optimizedBlob;
      const safeName = PERF.getOutputName(originalFile.name, prepared.hash, prepared.extension);
      const mediaFolder = prepared.kind === 'video' ? 'videos' : 'images';
      const path = `uploads/${user.uid}/${mediaFolder}/${safeName}`;
      const ref = window.DVStorage.ref(path);

      /* UI: uploading state */
      this.elBtnUpload.disabled = true;
      this.elBtnUpload.textContent = 'Uploading…';
      this.elBtnCancel.style.display = '';
      this.elProgressWrap.classList.add('visible');
      this._setProgress(0);
      this._clearResult();
      this.elProgressStatus.textContent = 'Uploading optimized media...';

      try {
        const existingUrl = await ref.getDownloadURL();
        await PERF.removeLegacyOriginals(window.DVStorage, path, {
          originalName: originalFile.name,
          hash: prepared.hash
        });
        this._setProgress(100);
        this.elProgressStatus.textContent = 'Duplicate found - reused existing upload.';
        await this._saveToFirestore(user.uid, originalFile, prepared, existingUrl, path, '', '');
        this.elResultUrl.textContent = existingUrl;
        this.elResult.classList.add('visible');
        this.lastUploadAt = Date.now();
        toast('Duplicate detected. Existing file reused.', 'success');
        this._resetUploadUI();
        return;
      } catch (_) {}

      this.uploadTask = ref.put(outputBlob, {
        cacheControl: 'public,max-age=31536000,immutable',
        contentType: prepared.mimeType,
        customMetadata: {
          originalName: originalFile.name,
          originalSize: String(originalFile.size),
          optimizedSize: String(prepared.bytesAfter),
          hash: prepared.hash,
          userId: user.uid
        }
      });

      this.uploadTask.on(
        firebase.storage.TaskEvent.STATE_CHANGED,
        /* progress */
        snap => {
          const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
          this._setProgress(pct);
          if (snap.state === firebase.storage.TaskState.PAUSED)
            this.elProgressStatus.textContent = 'Paused…';
          else
            this.elProgressStatus.textContent = 'Uploading…';
        },
        /* error */
        err => {
          if (err.code === 'storage/canceled') {
            toast('Upload cancelled.', 'info');
          } else {
            console.error('[DV] upload error:', err);
            toast('Upload failed: ' + err.message, 'error');
          }
          this._resetUploadUI();
        },
        /* complete */
        async () => {
          try {
            const downloadURL = await this.uploadTask.snapshot.ref.getDownloadURL();
            const deletedOriginals = await PERF.removeLegacyOriginals(window.DVStorage, path, {
              originalName: originalFile.name,
              hash: prepared.hash
            });
            await this._saveToFirestore(user.uid, originalFile, prepared, downloadURL, path, '', '');

            this._setProgress(100);
            this.elProgressStatus.textContent = 'Complete!';
            this.elResultUrl.textContent = downloadURL;
            this.elResult.classList.add('visible');
            toast(
              deletedOriginals.length
                ? 'Optimized file kept. Old duplicate was removed automatically.'
                : 'File uploaded successfully!',
              'success'
            );
            this.lastUploadAt = Date.now();

            setTimeout(() => {
              this._resetUploadUI();
              this._clearFile();
            }, 1800);

          } catch (err) {
            console.error('[DV] post-upload error:', err);
            toast('Saved to storage but Firestore write failed.', 'error');
            this._resetUploadUI();
          }
        }
      );
    }

    _setProgress(pct) {
      this.elProgressBar.style.width = pct + '%';
      this.elProgressPct.textContent = pct + '%';
    }

    _cancelUpload() {
      if (this.uploadTask) {
        this.uploadTask.cancel();
        this.uploadTask = null;
      }
      this._resetUploadUI();
    }

    _resetUploadUI() {
      this.elProgressWrap.classList.remove('visible');
      this.elBtnCancel.style.display = 'none';
      this.elBtnUpload.disabled = false;
      this.elBtnUpload.textContent = 'Upload File';
      this.uploadTask = null;
    }

    /* ── Firestore ──────────────────────────────────────── */
    async _saveToFirestore(userId, file, prepared, url, storagePath, thumbnailUrl, thumbPath) {
      if (!window.DVDB) throw new Error('Firestore not available');
      const docId = `${userId}_${prepared.hash}`;
      const payload = {
        url,
        storagePath,
        thumbnailUrl: thumbnailUrl || '',
        thumbnailPath: thumbPath || '',
        name: file.name,
        type: prepared.kind,
        mimeType: prepared.mimeType,
        size: prepared.bytesAfter,
        originalSize: file.size,
        optimizedSize: prepared.bytesAfter,
        width: prepared.width || 0,
        height: prepared.height || 0,
        duration: prepared.duration || 0,
        hash: prepared.hash,
        userId,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      await window.DVDB.collection(this.options.collection).doc(docId).set(payload, { merge: true });
      return payload;
    }

    /* ── Gallery Rendering ──────────────────────────────── */
    _renderGallery(items) {
      const count = items.length;
      this.elGalleryCount.textContent = count + ' file' + (count !== 1 ? 's' : '');

      if (count === 0) {
        this.elGallery.innerHTML = '<div class="dv-gallery-empty">No files yet. Upload something!</div>';
        return;
      }

      this.elGallery.innerHTML = '';
      const frag = document.createDocumentFragment();
      items.forEach(item => frag.appendChild(this._buildGalleryItem(item)));
      this.elGallery.appendChild(frag);
    }

    _buildGalleryItem(item) {
      const card = document.createElement('div');
      card.className = 'dv-gallery-item';
      card.dataset.id = item.id;

      const thumbSrc = item.thumbnailUrl || item.url;
      const thumb = item.type === 'image' || !!item.thumbnailUrl
        ? `<img class="dv-item-thumb" src="${this._escAttr(thumbSrc)}" alt="${this._escAttr(item.name)}" loading="lazy" decoding="async" />`
        : `<div class="dv-item-thumb video-thumb" style="background:#0d0d0e;">▶</div>`;

      card.innerHTML = `
        ${thumb}
        <div class="dv-item-overlay">
          <button class="dv-item-btn view"  title="View"       data-action="view">⤢</button>
          <button class="dv-item-btn copy"  title="Copy URL"   data-action="copy">⧉</button>
          <button class="dv-item-btn del"   title="Delete"     data-action="delete">⊘</button>
        </div>
        <div class="dv-item-info">
          <div class="dv-item-name">${this._escHtml(item.name || 'Unnamed')}</div>
          <div class="dv-item-date">${formatDate(item.createdAt)}</div>
        </div>
      `;

      card.addEventListener('click', e => {
        const action = e.target.closest('[data-action]');
        if (!action) return;
        e.stopPropagation();
        const a = action.dataset.action;
        if (a === 'view')   this._openLightbox(item);
        if (a === 'copy')   { copyToClipboard(item.url); }
        if (a === 'delete') this._confirmDelete(item);
      });

      return card;
    }

    _escHtml(str) {
      return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }
    _escAttr(str) {
      return String(str).replace(/"/g,'&quot;');
    }

    /* ── Lightbox ───────────────────────────────────────── */
    _openLightbox(item) {
      this.elLightboxInner.innerHTML = '';
      let media;
      if (item.type === 'video') {
        media = document.createElement('video');
        media.controls = true;
        media.autoplay = false;
        media.src = item.url;
      } else {
        media = document.createElement('img');
        media.src = item.url;
        media.alt = item.name;
      }
      media.className = 'dv-lightbox-media';
      this.elLightboxInner.appendChild(media);
      this.elLightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    _closeLightbox() {
      this.elLightbox.classList.remove('open');
      document.body.style.overflow = '';
      /* stop video */
      const vid = this.elLightboxInner.querySelector('video');
      if (vid) vid.pause();
    }

    /* ── Delete ─────────────────────────────────────────── */
    _confirmDelete(item) {
      this._pendingDeleteId   = item.id;
      this._pendingDeleteData = item;
      this.elConfirmBody.textContent = `"${item.name}" will be permanently removed from storage and database.`;
      this.elConfirmOvr.classList.add('open');
    }

    async _doDelete() {
      const id   = this._pendingDeleteId;
      const data = this._pendingDeleteData;
      this._closeConfirm();
      if (!id) return;

      try {
        /* Delete from Storage */
        if (window.DVStorage && data.storagePath) {
          await window.DVStorage.ref(data.storagePath).delete().catch(e => {
            if (e.code !== 'storage/object-not-found') throw e;
          });
        }
        if (window.DVStorage && data.thumbnailPath) {
          await window.DVStorage.ref(data.thumbnailPath).delete().catch(e => {
            if (e.code !== 'storage/object-not-found') throw e;
          });
        }
        /* Delete from Firestore */
        if (window.DVDB) await window.DVDB.collection(this.options.collection).doc(id).delete();

        toast('File deleted.', 'success');
      } catch (err) {
        console.error('[DV] delete error:', err);
        toast('Delete failed: ' + err.message, 'error');
      }
    }

    _closeConfirm() {
      this.elConfirmOvr.classList.remove('open');
      this._pendingDeleteId   = null;
      this._pendingDeleteData = null;
    }

    /* ── Public API ─────────────────────────────────────── */
    destroy() {
      if (this._unsubscribe) this._unsubscribe();
      this.container.innerHTML = '';
    }
  }

  /* ── Public Mount Interface ────────────────────────────── */
  global.DVUploader = {
    /**
     * Mount the uploader into any container.
     * @param {string|Element} selector – CSS selector or DOM element
     * @param {object}         options  – { collection: 'uploads' }
     * @returns {DVUploaderWidget}
     */
    mount(selector, options = {}) {
      const el = typeof selector === 'string' ? document.querySelector(selector) : selector;
      if (!el) { console.error('[DVUploader] Container not found:', selector); return null; }
      return new DVUploaderWidget(el, options);
    }
  };

})(window);

/* ============================================================
   USAGE EXAMPLE
   ─────────────────────────────────────────────────────────────
   <!-- In your HTML (after firebase.js): -->
   <div id="upload-app"></div>
   <script src="firebase.js"></script>
   <script src="dv-uploader.js"></script>
   <script>
     DVUploader.mount('#upload-app');
     // Custom Firestore collection:
     // DVUploader.mount('#upload-app', { collection: 'media' });
   </script>
   ============================================================ */
