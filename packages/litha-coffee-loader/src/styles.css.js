/**
 * Encapsulated Shadow DOM styles for <litha-coffee-loader>.
 * Only animates transform and opacity for smooth 60fps rendering.
 */
export function createLoaderStyles() {
  return `
    :host {
      --litha-primary: #1F4E3D;
      --litha-primary-dark: #15372b;
      --litha-secondary: #C69C6D;
      --litha-coffee: #4B2C20;
      --litha-crema: #D9A76A;
      --litha-machine: #26211f;
      --litha-machine-light: #3a3431;
      --litha-machine-dark: #1a1615;
      --litha-surface: #FBF8F3;
      --litha-text: #1F2421;
      --litha-muted: #5C665F;
      --litha-backdrop: rgba(18, 24, 21, 0.72);
      --litha-progress: 0;
      --litha-fill-cap: 0.78;
      --litha-foam-scale: 1;

      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--litha-text);
      display: contents;
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    .litha-overlay {
      position: fixed;
      inset: 0;
      z-index: 2147483000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      background: var(--litha-backdrop);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 260ms ease, visibility 260ms ease;
    }

    .litha-overlay[data-open="true"] {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }

    .litha-dialog {
      position: relative;
      width: min(100%, 24rem);
      max-height: calc(100dvh - 2rem);
      overflow-y: auto;
      background: var(--litha-surface);
      color: var(--litha-text);
      border-radius: 1.5rem;
      border: 1.5px solid rgba(198, 156, 109, 0.38);
      box-shadow:
        0 24px 60px rgba(0, 0, 0, 0.35),
        0 0 0 1px rgba(31, 78, 61, 0.08);
      padding: 1.5rem 1.35rem 1.4rem;
      text-align: center;
      transform: translateY(10px) scale(0.97);
      transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .litha-overlay[data-open="true"] .litha-dialog {
      transform: translateY(0) scale(1);
    }

    .litha-actions {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }

    .litha-icon-btn {
      appearance: none;
      border: 1px solid rgba(31, 78, 61, 0.18);
      background: rgba(255, 255, 255, 0.8);
      color: var(--litha-text);
      width: 2rem;
      height: 2rem;
      border-radius: 9999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 1.05rem;
      line-height: 1;
      cursor: pointer;
      transition: transform 140ms ease, background-color 140ms ease, border-color 140ms ease;
    }

    .litha-icon-btn:hover {
      background: #ffffff;
      border-color: var(--litha-primary);
    }

    .litha-icon-btn:focus-visible {
      outline: 2px solid var(--litha-primary);
      outline-offset: 2px;
    }

    .litha-icon-btn[hidden] {
      display: none;
    }

    .litha-header {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      margin-bottom: 0.25rem;
      padding: 0 2.25rem;
    }

    .litha-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.22rem 0.7rem;
      border-radius: 9999px;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      background: rgba(31, 78, 61, 0.1);
      color: var(--litha-primary);
      border: 1px solid rgba(31, 78, 61, 0.2);
    }

    .litha-scene {
      position: relative;
      width: 220px;
      height: 228px;
      margin: 0.25rem auto 0.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .litha-svg {
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    /* Drink variants */
    .litha-overlay[data-drink="espresso"] {
      --litha-fill-cap: 0.68;
      --litha-foam-scale: 0.9;
    }

    .litha-overlay[data-drink="long"] {
      --litha-fill-cap: 0.92;
      --litha-foam-scale: 0.75;
    }

    .litha-overlay[data-drink="cappuccino"] {
      --litha-fill-cap: 0.9;
      --litha-foam-scale: 2.1;
      --litha-crema: #F7EFE4;
    }

    /* Liquid rise inside glass */
    .litha-liquid-fill {
      transform-box: fill-box;
      transform-origin: center bottom;
      transform: scaleY(calc((var(--litha-progress) / 100) * var(--litha-fill-cap)));
      transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .litha-foam {
      transform-box: fill-box;
      transform-origin: center top;
      transform: scaleY(var(--litha-foam-scale));
    }

    /* Indeterminate brewing loop */
    .litha-overlay[data-mode="indeterminate"][data-state="brewing"] .litha-liquid-fill {
      animation: litha-indeterminate-fill 2.6s ease-in-out infinite;
    }

    /* Pouring coffee stream */
    .litha-stream-group {
      transform-box: fill-box;
      transform-origin: center top;
      opacity: 0;
      transform: scaleY(0);
      transition: opacity 200ms ease, transform 220ms ease;
    }

    .litha-overlay[data-state="brewing"] .litha-stream-group {
      opacity: 1;
      transform: scaleY(1);
    }

    .litha-overlay[data-state="brewing"] .litha-stream {
      animation: litha-stream-pulse 0.55s ease-in-out infinite alternate;
    }

    /* Steam wisps */
    .litha-steam {
      opacity: 0;
    }

    .litha-overlay[data-open="true"]:not([data-state="idle"]) .litha-steam--1 {
      animation: litha-steam-rise 2.2s ease-out infinite;
    }
    .litha-overlay[data-open="true"]:not([data-state="idle"]) .litha-steam--2 {
      animation: litha-steam-rise 2.2s ease-out 0.55s infinite;
    }
    .litha-overlay[data-open="true"]:not([data-state="idle"]) .litha-steam--3 {
      animation: litha-steam-rise 2.2s ease-out 1.1s infinite;
    }

    /* Ready state */
    .litha-ready-spark {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      transform: scale(0.5);
      transition: opacity 240ms ease, transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .litha-overlay[data-state="ready"] .litha-ready-spark {
      opacity: 1;
      transform: scale(1);
    }

    .litha-overlay[data-state="ready"] .litha-stream-group {
      opacity: 0;
      transform: scaleY(0);
    }

    /* Falling coffee beans */
    .litha-beans {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
    }

    .litha-bean {
      position: absolute;
      top: 12px;
      width: 11px;
      height: 15px;
      border-radius: 50% 50% 48% 48%;
      background: var(--litha-coffee);
      box-shadow: inset 0 0 0 1px rgba(217, 167, 106, 0.35);
      opacity: 0;
    }

    .litha-bean::after {
      content: "";
      position: absolute;
      left: 50%;
      top: 2px;
      bottom: 2px;
      width: 1.5px;
      background: rgba(251, 248, 243, 0.5);
      transform: translateX(-50%) rotate(10deg);
      border-radius: 99px;
    }

    .litha-bean--1 { left: 16%; }
    .litha-bean--2 { left: 82%; }
    .litha-bean--3 { left: 49%; }

    .litha-overlay[data-state="brewing"] .litha-bean--1 {
      animation: litha-bean-drop 2.3s linear infinite;
    }
    .litha-overlay[data-state="brewing"] .litha-bean--2 {
      animation: litha-bean-drop 2.7s linear 0.9s infinite;
    }
    .litha-overlay[data-state="brewing"] .litha-bean--3 {
      animation: litha-bean-drop 2.5s linear 1.6s infinite;
    }

    /* Status LED */
    .litha-overlay[data-state="brewing"] .litha-led {
      animation: litha-led-pulse 1.1s ease-in-out infinite alternate;
    }

    /* Progress bar & status copy */
    .litha-status {
      margin: 0.25rem 0 0.75rem;
      min-height: 2.6em;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.25rem;
    }

    .litha-message {
      margin: 0;
      font-size: 0.96rem;
      font-weight: 600;
      line-height: 1.35;
      color: var(--litha-text);
    }

    .litha-sub {
      margin: 0;
      font-size: 0.76rem;
      color: var(--litha-muted);
      letter-spacing: 0.02em;
    }

    .litha-progress-track {
      width: 100%;
      height: 7px;
      border-radius: 9999px;
      background: rgba(31, 78, 61, 0.12);
      overflow: hidden;
      position: relative;
    }

    .litha-progress-bar {
      width: 100%;
      height: 100%;
      border-radius: 9999px;
      background: linear-gradient(90deg, var(--litha-primary), var(--litha-secondary));
      transform-origin: left center;
      transform: scaleX(calc(var(--litha-progress) / 100));
      transition: transform 240ms ease-out;
    }

    .litha-overlay[data-mode="indeterminate"][data-state="brewing"] .litha-progress-bar {
      width: 45%;
      animation: litha-indeterminate-bar 1.35s ease-in-out infinite;
    }

    .litha-percent {
      margin-top: 0.45rem;
      font-size: 0.75rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: var(--litha-primary);
    }

    .litha-overlay[data-mode="indeterminate"] .litha-percent {
      opacity: 0.78;
    }

    /* v0.2 — bouton sucre + cube qui tombe */
    .litha-sugar-btn {
      margin-top: 0.7rem;
      font: inherit;
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--litha-primary);
      background: transparent;
      border: 1.5px dashed var(--litha-primary);
      border-radius: 9999px;
      padding: 0.35rem 0.9rem;
      cursor: pointer;
      transition: transform 150ms ease;
    }
    .litha-sugar-btn:hover:not(:disabled) { transform: scale(1.06); }
    .litha-sugar-btn:active:not(:disabled) { transform: scale(0.94); }
    .litha-sugar-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .litha-sugar-btn:focus-visible { outline: 2px solid var(--litha-primary); outline-offset: 2px; }
    .litha-overlay[data-state="ready"] .litha-sugar-btn { visibility: hidden; }
    .litha-sugar-cube {
      fill: #FFFFFF;
      stroke: var(--litha-secondary, #C69C6D);
      stroke-width: 1.5;
      transform-box: fill-box;
      transform-origin: center;
      animation: litha-sugar-drop 900ms cubic-bezier(0.5, 0, 0.75, 0) forwards;
    }
    @keyframes litha-sugar-drop {
      0% { transform: translateY(0) rotate(0deg); opacity: 1; }
      80% { opacity: 1; }
      100% { transform: translateY(78px) rotate(160deg); opacity: 0; }
    }

    /* Keyframes (transform & opacity only) */
    @keyframes litha-indeterminate-fill {
      0% { transform: scaleY(0.14); }
      55% { transform: scaleY(calc(var(--litha-fill-cap) * 0.85)); }
      85% { transform: scaleY(calc(var(--litha-fill-cap) * 0.72)); }
      100% { transform: scaleY(0.14); }
    }

    @keyframes litha-stream-pulse {
      0% { transform: scaleX(0.88); opacity: 0.85; }
      100% { transform: scaleX(1.12); opacity: 1; }
    }

    @keyframes litha-steam-rise {
      0% { transform: translateY(4px) scaleY(0.85); opacity: 0; }
      35% { opacity: 0.65; }
      100% { transform: translateY(-20px) scaleY(1.15); opacity: 0; }
    }

    @keyframes litha-bean-drop {
      0% { transform: translateY(-10px) rotate(0deg); opacity: 0; }
      18% { opacity: 0.85; }
      80% { opacity: 0.75; }
      100% { transform: translateY(118px) rotate(220deg); opacity: 0; }
    }

    @keyframes litha-led-pulse {
      0% { opacity: 0.45; }
      100% { opacity: 1; }
    }

    @keyframes litha-indeterminate-bar {
      0% { transform: translateX(-105%); }
      100% { transform: translateX(235%); }
    }

    /* Calm accessible mode: prefers-reduced-motion or manual toggle */
    @media (prefers-reduced-motion: reduce) {
      .litha-overlay,
      .litha-dialog,
      .litha-liquid-fill,
      .litha-progress-bar,
      .litha-ready-spark {
        transition-duration: 0.01ms !important;
      }

      .litha-stream-group,
      .litha-steam,
      .litha-bean,
      .litha-led {
        animation: none !important;
        opacity: 0 !important;
      }

      .litha-overlay[data-mode="indeterminate"][data-state="brewing"] .litha-liquid-fill {
        animation: none !important;
        transform: scaleY(calc(var(--litha-fill-cap) * 0.6));
      }

      .litha-overlay[data-mode="indeterminate"][data-state="brewing"] .litha-progress-bar {
        animation: none !important;
        width: 100%;
        transform: scaleX(0.6);
      }
    }

    .litha-overlay[data-reduced-motion="true"] .litha-overlay,
    .litha-overlay[data-reduced-motion="true"] .litha-dialog,
    .litha-overlay[data-reduced-motion="true"] .litha-liquid-fill,
    .litha-overlay[data-reduced-motion="true"] .litha-progress-bar,
    .litha-overlay[data-reduced-motion="true"] .litha-ready-spark {
      transition-duration: 0.01ms !important;
    }

    .litha-overlay[data-reduced-motion="true"] .litha-stream-group,
    .litha-overlay[data-reduced-motion="true"] .litha-steam,
    .litha-overlay[data-reduced-motion="true"] .litha-bean,
    .litha-overlay[data-reduced-motion="true"] .litha-led {
      animation: none !important;
      opacity: 0 !important;
    }

    .litha-overlay[data-reduced-motion="true"][data-mode="indeterminate"][data-state="brewing"] .litha-liquid-fill {
      animation: none !important;
      transform: scaleY(calc(var(--litha-fill-cap) * 0.6));
    }

    .litha-overlay[data-reduced-motion="true"][data-mode="indeterminate"][data-state="brewing"] .litha-progress-bar {
      animation: none !important;
      width: 100%;
      transform: scaleX(0.6);
    }

    @media (max-width: 420px) {
      .litha-dialog {
        padding: 1.25rem 1rem 1.15rem;
        border-radius: 1.2rem;
      }

      .litha-scene {
        width: 190px;
        height: 198px;
      }
    }
  `;
}
