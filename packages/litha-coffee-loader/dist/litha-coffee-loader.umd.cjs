(function(a,n){typeof exports=="object"&&typeof module<"u"?n(exports):typeof define=="function"&&define.amd?define(["exports"],n):(a=typeof globalThis<"u"?globalThis:a||self,n(a.LithaCoffeeLoader={}))})(this,(function(a){"use strict";function n(){return`
    <div class="litha-scene" aria-hidden="true">
      <!-- Falling roasted coffee beans (CSS animated) -->
      <div class="litha-beans">
        <span class="litha-bean litha-bean--1"></span>
        <span class="litha-bean litha-bean--2"></span>
        <span class="litha-bean litha-bean--3"></span>
      </div>

      <svg
        class="litha-svg"
        viewBox="0 0 260 270"
        width="260"
        height="270"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <!-- Glass interior clip path for rising liquid & foam -->
          <clipPath id="litha-glass-clip">
            <path d="M97 166 L163 166 L156 226 C155 232 150 236 144 236 L116 236 C110 236 105 232 104 226 Z" />
          </clipPath>

          <!-- Subtle metallic gradient for machine chassis -->
          <linearGradient id="litha-chassis-grad" x1="40" y1="24" x2="220" y2="246" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="var(--litha-machine-light, #3a3431)" />
            <stop offset="55%" stop-color="var(--litha-machine, #26211f)" />
            <stop offset="100%" stop-color="var(--litha-machine-dark, #1a1615)" />
          </linearGradient>

          <linearGradient id="litha-primary-grad" x1="48" y1="22" x2="212" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="var(--litha-primary, #1F4E3D)" />
            <stop offset="100%" stop-color="var(--litha-primary-dark, #15372b)" />
          </linearGradient>

          <linearGradient id="litha-glass-sheen" x1="94" y1="164" x2="164" y2="236" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.42" />
            <stop offset="35%" stop-color="#ffffff" stop-opacity="0.06" />
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0.22" />
          </linearGradient>
        </defs>

        <!-- Drop shadow under base -->
        <ellipse cx="130" cy="252" rx="88" ry="8" fill="#000000" opacity="0.16" />

        <!-- Machine rear body -->
        <rect x="48" y="34" width="164" height="206" rx="16" fill="url(#litha-chassis-grad)" />

        <!-- Eco-green Litha top crown -->
        <path
          d="M48 48 C48 34 59 24 73 24 L187 24 C201 24 212 34 212 48 L212 86 L48 86 Z"
          fill="url(#litha-primary-grad)"
        />
        <!-- Copper/gold trim line -->
        <rect x="48" y="84" width="164" height="4" fill="var(--litha-secondary, #C69C6D)" />

        <!-- Top cup warmer rail -->
        <rect x="74" y="18" width="112" height="6" rx="3" fill="var(--litha-secondary, #C69C6D)" opacity="0.9" />

        <!-- Brand badge: LITHA ESPRESSO -->
        <rect x="73" y="38" width="114" height="24" rx="12" fill="rgba(255,255,255,0.1)" stroke="var(--litha-secondary, #C69C6D)" stroke-width="1.2" />
        <text
          x="130"
          y="53.5"
          text-anchor="middle"
          fill="#FBF8F3"
          font-family="system-ui, -apple-system, sans-serif"
          font-size="9.5"
          font-weight="700"
          letter-spacing="1.8"
        >LITHA ESPRESSO</text>

        <!-- Control buttons & eco status LED -->
        <circle cx="84" cy="73" r="4" fill="var(--litha-secondary, #C69C6D)" opacity="0.85" />
        <circle cx="176" cy="73" r="4" fill="var(--litha-secondary, #C69C6D)" opacity="0.85" />
        <circle class="litha-led" cx="130" cy="73" r="4.5" fill="#5EEAD4" />

        <!-- Recessed brewing bay -->
        <rect x="64" y="96" width="132" height="140" rx="10" fill="#171413" />
        <rect x="68" y="100" width="124" height="132" rx="8" fill="#211c1a" />

        <!-- Group head & portafilter -->
        <rect x="104" y="96" width="52" height="16" rx="4" fill="#463f3c" />
        <rect x="110" y="110" width="40" height="12" rx="3" fill="#5e5450" />
        <!-- Portafilter handle -->
        <path d="M150 113 L194 109 C197 109 199 111 199 114 C199 117 197 119 194 119 L150 119 Z" fill="var(--litha-primary, #1F4E3D)" />
        <circle cx="195" cy="114" r="3" fill="var(--litha-secondary, #C69C6D)" />

        <!-- Spout nozzle -->
        <path d="M123 122 L137 122 L134 131 L126 131 Z" fill="#8b817c" />

        <!-- Coffee pouring stream (animated via scaleY/opacity) -->
        <g class="litha-stream-group">
          <rect
            class="litha-stream"
            x="127.5"
            y="131"
            width="5"
            height="100"
            rx="2.5"
            fill="var(--litha-coffee, #4B2C20)"
          />
          <rect
            class="litha-stream-highlight"
            x="129"
            y="131"
            width="1.5"
            height="100"
            rx="0.75"
            fill="var(--litha-crema, #D9A76A)"
            opacity="0.55"
          />
        </g>

        <!-- Rising coffee liquid inside clipped glass -->
        <g clip-path="url(#litha-glass-clip)">
          <g class="litha-liquid-fill">
            <!-- Main coffee body -->
            <rect
              x="92"
              y="165"
              width="76"
              height="74"
              fill="var(--litha-coffee, #4B2C20)"
            />
            <!-- Crema / Milk foam top band -->
            <rect
              class="litha-foam"
              x="92"
              y="164"
              width="76"
              height="10"
              fill="var(--litha-crema, #D9A76A)"
            />
            <!-- Subtle shimmer band on liquid -->
            <ellipse
              class="litha-surface-wave"
              cx="130"
              cy="166"
              rx="34"
              ry="3"
              fill="#fff7ed"
              opacity="0.35"
            />
          </g>
        </g>

        <!-- Sugar cubes dropped by the user (added by JS, v0.2) -->
        <g class="litha-sugar-layer"></g>

        <!-- Glass cup outline & handle -->
        <path
          d="M161 174 C174 174 178 182 178 193 C178 205 171 213 158 213"
          stroke="#e7e5e4"
          stroke-width="4.5"
          stroke-linecap="round"
          opacity="0.88"
        />
        <path
          d="M95 164 L165 164 L158 227 C157 234 151 238 144 238 L116 238 C109 238 103 234 102 227 Z"
          fill="url(#litha-glass-sheen)"
          stroke="#f5f5f4"
          stroke-width="2.5"
          stroke-linejoin="round"
        />
        <!-- Vertical glass reflection highlight -->
        <path
          d="M104 172 L108 224"
          stroke="#ffffff"
          stroke-width="2.5"
          stroke-linecap="round"
          opacity="0.45"
        />

        <!-- Drip tray -->
        <rect x="60" y="236" width="140" height="10" rx="4" fill="#3a3431" />
        <rect x="74" y="236" width="112" height="3" rx="1.5" fill="var(--litha-secondary, #C69C6D)" opacity="0.65" />

        <!-- Steam wisps above the cup -->
        <g class="litha-steam-group">
          <path class="litha-steam litha-steam--1" d="M114 158 C110 148 118 140 114 130" stroke="#FBF8F3" stroke-width="2.4" stroke-linecap="round" />
          <path class="litha-steam litha-steam--2" d="M130 156 C135 146 126 138 131 126" stroke="#FBF8F3" stroke-width="2.6" stroke-linecap="round" />
          <path class="litha-steam litha-steam--3" d="M146 158 C142 148 150 140 146 130" stroke="#FBF8F3" stroke-width="2.4" stroke-linecap="round" />
        </g>

        <!-- Ready sparkle badge (visible when coffee is ready) -->
        <g class="litha-ready-spark">
          <circle cx="174" cy="152" r="13" fill="var(--litha-primary, #1F4E3D)" stroke="var(--litha-secondary, #C69C6D)" stroke-width="2" />
          <path d="M168.5 152.5 L172.2 156 L179.5 148.5" stroke="#FBF8F3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      </svg>
    </div>
  `}function b(){return`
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
  `}const d="litha-coffee-loader",r=["Torréfaction artisanale aux granulés de bois…","Les grains fraîchement moulus libèrent leurs arômes…","Le café arrive en voilier-cargo jusqu’à votre tasse…","On chauffe l’eau à 92 °C pour révéler la crema…","L’odeur du café chaud embaume déjà la pause…"],u={espresso:"Espresso",long:"Café Long",cappuccino:"Cappuccino"},m=["Un sucre ? Excellent choix.","Deux sucres. On ne juge pas.","Trois sucres ! La machine hausse un sourcil.","Quatre sucres… c’est encore du café ?","Cinq sucres ! Votre dentiste vient de frissonner.","Le sucrier est vide. La machine fait grève."],p=6,g={espresso:{title:"Votre Espresso Litha est prêt ! Bonne dégustation ☕",sub:"Crema dorée, arômes intenses et chaleur réconfortante — savourez l’instant."},long:{title:"Votre Café Long Litha est prêt ! Bonne dégustation ☕",sub:"Doux, généreux et délicatement boisé — prenez le temps d’en profiter."},cappuccino:{title:"Votre Cappuccino Litha est prêt ! Bonne dégustation ☕",sub:"Mousse veloutée et cœur espresso onctueux — un vrai moment de plaisir."}};function v(){if(typeof window>"u")return;const c=window.AudioContext||window.webkitAudioContext;if(c)try{const e=new c,t=e.currentTime;[523.25,659.25].forEach((o,s)=>{const l=e.createOscillator(),h=e.createGain();l.type="sine",l.frequency.setValueAtTime(o,t+s*.09),h.gain.setValueAtTime(.001,t+s*.09),h.gain.exponentialRampToValueAtTime(.06,t+s*.09+.02),h.gain.exponentialRampToValueAtTime(.001,t+s*.09+.25),l.connect(h),h.connect(e.destination),l.start(t+s*.09),l.stop(t+s*.09+.27)}),window.setTimeout(()=>{typeof e.close=="function"&&e.close().catch(()=>{})},500)}catch{}}const x=typeof HTMLElement<"u"?HTMLElement:class{};class y extends x{static get observedAttributes(){return["open","mode","drink","progress","reduced-motion"]}constructor(){if(super(),this._state="idle",this._mode="indeterminate",this._drink="espresso",this._progress=0,this._messages=[...r],this._messageIndex=0,this._reducedMotionOverride=null,this._soundEnabled=!1,this._muted=!1,this._readyDelay=600,this._subtitle="Litha Espresso • Éco-torréfaction",this._readyTitle=null,this._readySub=null,this._sugarCount=0,this._sugarJokes=m,this._sugarIncluded="({n} sucre(s) inclus)",this._messageTimer=null,this._closeTimer=null,this._previousFocus=null,this._previousOverflow=null,this._scrollLocked=!1,this._onKeyDown=this._handleKeyDown.bind(this),this._onCloseClick=()=>this.close("user"),this._onSoundClick=()=>this._toggleMute(),this._onSugarClick=()=>this.addSugar(),typeof this.attachShadow=="function"){const e=this.attachShadow({mode:"open"});e.innerHTML=`
        <style>${b()}</style>
        <div
          class="litha-overlay"
          data-open="false"
          data-mode="indeterminate"
          data-state="idle"
          data-drink="espresso"
          data-reduced-motion="false"
        >
          <div
            class="litha-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Chargement Litha Espresso"
            tabindex="-1"
          >
            <div class="litha-actions">
              <button
                type="button"
                class="litha-icon-btn litha-sound-btn"
                aria-label="Activer ou couper le son"
                aria-pressed="false"
                hidden
              >♪</button>
              <button
                type="button"
                class="litha-icon-btn litha-close-btn"
                aria-label="Fermer la fenêtre de chargement"
              >×</button>
            </div>

            <div class="litha-header">
              <span class="litha-pill">Espresso</span>
            </div>

            ${n()}

            <div class="litha-status" aria-live="polite" aria-atomic="true">
              <p class="litha-message">${r[0]}</p>
              <p class="litha-sub">Litha Espresso • Éco-torréfaction</p>
            </div>

            <div
              class="litha-progress-track"
              role="progressbar"
              aria-label="Progression de préparation du café"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuetext="Chargement en cours"
            >
              <div class="litha-progress-bar"></div>
            </div>

            <div class="litha-percent">Préparation…</div>

            <button type="button" class="litha-sugar-btn" aria-label="Ajouter un sucre dans le café">
              <span class="litha-sugar-label">+ 1 sucre</span> <span class="litha-sugar-count" aria-hidden="true"></span>
            </button>
          </div>
        </div>
      `,this._overlay=e.querySelector(".litha-overlay"),this._dialog=e.querySelector(".litha-dialog"),this._pill=e.querySelector(".litha-pill"),this._messageEl=e.querySelector(".litha-message"),this._subEl=e.querySelector(".litha-sub"),this._progressBarEl=e.querySelector(".litha-progress-track"),this._percentEl=e.querySelector(".litha-percent"),this._closeBtn=e.querySelector(".litha-close-btn"),this._soundBtn=e.querySelector(".litha-sound-btn"),this._sugarBtn=e.querySelector(".litha-sugar-btn"),this._sugarCountEl=e.querySelector(".litha-sugar-count"),this._sugarLabelEl=e.querySelector(".litha-sugar-label"),this._sugarLayer=e.querySelector(".litha-sugar-layer"),this._sugarBtn.addEventListener("click",this._onSugarClick),this._closeBtn.addEventListener("click",this._onCloseClick),this._soundBtn.addEventListener("click",this._onSoundClick)}}disconnectedCallback(){this._clearTimers(),this._unlockScroll(),typeof document<"u"&&document.removeEventListener("keydown",this._onKeyDown,!0)}attributeChangedCallback(e,t,i){e==="drink"&&i?this.setDrink(i):e==="mode"&&i?(this._mode=i==="determinate"?"determinate":"indeterminate",this._syncUI()):e==="progress"&&i!==null?this.setProgress(Number(i)):e==="reduced-motion"?this.setReducedMotion(i===null?null:i!=="false"):e==="open"&&(i!==null&&this._state==="idle"?this.open({determinate:this._mode==="determinate"}):i===null&&this._state!=="idle"&&this.close("attribute"))}_prefersReducedMotion(){return this._reducedMotionOverride!==null?!!this._reducedMotionOverride:typeof window<"u"&&typeof window.matchMedia=="function"?window.matchMedia("(prefers-reduced-motion: reduce)").matches:!1}setColors(e={}){if(!e||typeof e!="object")return;Object.entries({primary:"--litha-primary",primaryDark:"--litha-primary-dark",secondary:"--litha-secondary",coffee:"--litha-coffee",crema:"--litha-crema",surface:"--litha-surface",text:"--litha-text",backdrop:"--litha-backdrop"}).forEach(([i,o])=>{e[i]&&this.style.setProperty(o,String(e[i]))})}setDrink(e){const t=u[e]?e:"espresso";this._drink=t,this._syncUI()}setMessages(e){Array.isArray(e)&&e.length>0?this._messages=e.map(String):this._messages=[...r],this._messageIndex=0,this._updateMessageText()}setReducedMotion(e){this._reducedMotionOverride=e===null?null:!!e,this._syncUI(),this._state==="brewing"&&this._restartMessageRotation()}setSound(e){this._soundEnabled=!!e,this._soundBtn&&(this._soundBtn.hidden=!this._soundEnabled,this._soundBtn.setAttribute("aria-pressed",String(this._muted)),this._soundBtn.textContent=this._muted?"✕♪":"♪")}_toggleMute(){this._muted=!this._muted,this.setSound(this._soundEnabled)}open(e={}){this._clearCloseTimer(),e.drink&&this.setDrink(e.drink),e.messages&&this.setMessages(e.messages),e.colors&&this.setColors(e.colors),typeof e.sound=="boolean"&&this.setSound(e.sound),typeof e.reducedMotion=="boolean"&&(this._reducedMotionOverride=e.reducedMotion),typeof e.readyDelay=="number"&&e.readyDelay>=0&&(this._readyDelay=e.readyDelay),typeof e.subtitle=="string"&&(this._subtitle=e.subtitle),typeof e.readyTitle=="string"&&(this._readyTitle=e.readyTitle),typeof e.readySub=="string"&&(this._readySub=e.readySub),this._sugarBtn&&(this._sugarBtn.hidden=e.sugar===!1),Array.isArray(e.sugarJokes)&&e.sugarJokes.length&&(this._sugarJokes=e.sugarJokes.map(String)),typeof e.sugarIncluded=="string"&&(this._sugarIncluded=e.sugarIncluded),typeof e.sugarLabel=="string"&&this._sugarLabelEl&&(this._sugarLabelEl.textContent=e.sugarLabel),this._mode=e.determinate?"determinate":"indeterminate",this._state==="idle"&&(typeof document<"u"&&(this._previousFocus=document.activeElement instanceof HTMLElement?document.activeElement:null,document.addEventListener("keydown",this._onKeyDown,!0)),this._lockScroll(),this._progress=this._mode==="determinate"?0:12,this._messageIndex=0,this._resetSugar()),this._state="brewing",this._syncUI(),this._updateMessageText(),this._restartMessageRotation(),this._dialog&&typeof this._dialog.focus=="function"&&this._dialog.focus({preventScroll:!0})}setProgress(e){const t=Number.isFinite(Number(e))?Number(e):0,i=Math.max(0,Math.min(100,Math.round(t)));this._progress=i,this._syncUI(),this._mode==="determinate"&&this._state==="brewing"&&i>=100&&this.finish()}finish(){if(this._state==="idle"||this._state==="ready")return;if(this._clearMessageTimer(),this._state="ready",this._progress=100,this._syncUI(),this._messageEl){const t=g[this._drink]||g.espresso;let i=this._readyTitle||t.title;this._sugarCount>0&&(i+=" "+this._sugarIncluded.split("{n}").join(String(this._sugarCount))),this._messageEl.textContent=i,this._subEl&&(this._subEl.textContent=this._readySub||t.sub)}this._soundEnabled&&!this._muted&&v();const e=this._prefersReducedMotion()?Math.min(this._readyDelay,220):this._readyDelay;this._clearCloseTimer(),this._closeTimer=window.setTimeout(()=>{this.close("complete")},e)}close(e="api"){if(!(this._state==="idle"&&!this._scrollLocked)){if(this._clearTimers(),this._state="idle",this._syncUI(),this._unlockScroll(),typeof document<"u"&&document.removeEventListener("keydown",this._onKeyDown,!0),this._previousFocus&&typeof this._previousFocus.focus=="function")try{this._previousFocus.focus({preventScroll:!0})}catch{}this._previousFocus=null,typeof this.dispatchEvent=="function"&&typeof CustomEvent<"u"&&this.dispatchEvent(new CustomEvent("litha:close",{detail:{reason:e}}))}}_restartMessageRotation(){this._clearMessageTimer(),!(this._prefersReducedMotion()||this._messages.length<=1)&&(this._messageTimer=window.setInterval(()=>{this._state==="brewing"&&(this._messageIndex=(this._messageIndex+1)%this._messages.length,this._updateMessageText())},2e3))}_updateMessageText(){!this._messageEl||this._state==="ready"||(this._messageEl.textContent=this._messages[this._messageIndex]||r[0],this._subEl&&(this._subEl.textContent=this._subtitle))}addSugar(){if(this._state==="brewing"&&!(this._sugarCount>=p)){if(this._sugarCount+=1,this._sugarLayer&&typeof document<"u"){const e=document.createElementNS("http://www.w3.org/2000/svg","rect"),t=this._sugarCount*37%30-15;e.setAttribute("x",String(124+t)),e.setAttribute("y","112"),e.setAttribute("width","11"),e.setAttribute("height","11"),e.setAttribute("rx","2"),e.setAttribute("class","litha-sugar-cube"),this._sugarLayer.appendChild(e),window.setTimeout(()=>e.remove(),1200)}if(this._sugarCountEl&&(this._sugarCountEl.textContent=`(${this._sugarCount})`),this._messageEl){const e=this._sugarJokes;this._messageEl.textContent=e[Math.min(this._sugarCount,e.length)-1]}this._sugarBtn&&this._sugarCount>=p&&(this._sugarBtn.disabled=!0),this._restartMessageRotation(),typeof this.dispatchEvent=="function"&&typeof CustomEvent<"u"&&this.dispatchEvent(new CustomEvent("litha:sugar",{detail:{count:this._sugarCount}}))}}_resetSugar(){this._sugarCount=0,this._sugarCountEl&&(this._sugarCountEl.textContent=""),this._sugarBtn&&(this._sugarBtn.disabled=!1),this._sugarLayer&&(this._sugarLayer.innerHTML="")}_syncUI(){if(!this._overlay)return;const e=this._state!=="idle",t=this._prefersReducedMotion();this._overlay.setAttribute("data-open",String(e)),this._overlay.setAttribute("data-mode",this._mode),this._overlay.setAttribute("data-state",this._state),this._overlay.setAttribute("data-drink",this._drink),this._overlay.setAttribute("data-reduced-motion",String(t)),this.style.setProperty("--litha-progress",String(this._progress)),this._pill&&(this._pill.textContent=u[this._drink]||"Espresso"),this._progressBarEl&&(this._mode==="determinate"||this._state==="ready"?(this._progressBarEl.setAttribute("aria-valuenow",String(this._progress)),this._progressBarEl.removeAttribute("aria-valuetext")):(this._progressBarEl.removeAttribute("aria-valuenow"),this._progressBarEl.setAttribute("aria-valuetext","Préparation en cours"))),this._percentEl&&(this._state==="ready"?this._percentEl.textContent="100 % — Bonne dégustation !":this._mode==="determinate"?this._percentEl.textContent=`${this._progress} %`:this._percentEl.textContent="Extraction en cours…")}_lockScroll(){this._scrollLocked||typeof document>"u"||!document.body||(this._previousOverflow=document.body.style.overflow,document.body.style.overflow="hidden",this._scrollLocked=!0)}_unlockScroll(){!this._scrollLocked||typeof document>"u"||!document.body||(document.body.style.overflow=this._previousOverflow||"",this._previousOverflow=null,this._scrollLocked=!1)}_handleKeyDown(e){if(this._state==="idle")return;if(e.key==="Escape"){e.preventDefault(),this.close("escape");return}if(e.key!=="Tab"||!this.shadowRoot)return;const t=Array.from(this.shadowRoot.querySelectorAll("button:not([hidden]):not([disabled])"));if(t.length===0){e.preventDefault();return}const i=this.shadowRoot.activeElement,o=t[0],s=t[t.length-1];e.shiftKey?(i===o||!t.includes(i))&&(e.preventDefault(),s.focus()):(i===s||!t.includes(i))&&(e.preventDefault(),o.focus())}_clearMessageTimer(){this._messageTimer!==null&&typeof window<"u"&&(window.clearInterval(this._messageTimer),this._messageTimer=null)}_clearCloseTimer(){this._closeTimer!==null&&typeof window<"u"&&(window.clearTimeout(this._closeTimer),this._closeTimer=null)}_clearTimers(){this._clearMessageTimer(),this._clearCloseTimer()}}function f(){return typeof window>"u"||typeof customElements>"u"?!1:(customElements.get(d)||customElements.define(d,y),!0)}class _{constructor(e={}){this.options={drink:"espresso",messages:[...r],colors:void 0,container:void 0,sound:!1,reducedMotion:void 0,readyDelay:800,minDuration:0,onClose:void 0,...e},this._element=null,this._isOpen=!1,this._openedAt=0,this._stopTimer=null,this._onElementClose=t=>{var i;this._isOpen=!1,typeof this.options.onClose=="function"&&this.options.onClose(((i=t==null?void 0:t.detail)==null?void 0:i.reason)??"close")}}_ensureElement(){if(typeof document>"u")return null;if(f(),!this._element){const t=document.createElement(d);t.addEventListener("litha:close",this._onElementClose),this._element=t}const e=this.options.container||document.body;return e&&this._element.parentNode!==e&&e.appendChild(this._element),this._element}start(e={}){const t=this._ensureElement();if(!t)return this;const i={...this.options,...e};return this._stopTimer&&(clearTimeout(this._stopTimer),this._stopTimer=null),typeof e.minDuration=="number"&&(this.options.minDuration=e.minDuration),this._isOpen||(this._openedAt=Date.now()),this._isOpen=!0,t.open(i),this}setProgress(e){return this._element?(this._element.setProgress(e),this):this}stop(){if(!this._element||!this._isOpen)return this;const e=Date.now()-this._openedAt,t=Math.max(0,(this.options.minDuration||0)-e);return t===0?this._element.finish():this._stopTimer||(this._stopTimer=setTimeout(()=>{var i;this._stopTimer=null,(i=this._element)==null||i.finish()},t)),this}addSugar(){var e;return(e=this._element)==null||e.addSugar(),this}close(){return this._element?(this._isOpen=!1,this._element.close("api"),this):this}setDrink(e){return this.options.drink=e,this._element&&this._element.setDrink(e),this}setMessages(e){return this.options.messages=e,this._element&&this._element.setMessages(e),this}setColors(e){return this.options.colors={...this.options.colors,...e},this._element&&this._element.setColors(this.options.colors),this}setReducedMotion(e){return this.options.reducedMotion=e,this._element&&this._element.setReducedMotion(e),this}destroy(){this._stopTimer&&(clearTimeout(this._stopTimer),this._stopTimer=null),this._element&&(this._element.close("destroy"),this._element.removeEventListener("litha:close",this._onElementClose),this._element.remove(),this._element=null),this._isOpen=!1}}f(),a.CoffeeLoader=_,a.DEFAULT_MESSAGES=r,a.DRINK_LABELS=u,a.LITHA_TAG_NAME=d,a.LithaCoffeeLoaderElement=y,a.SUGAR_JOKES=m,a.default=_,a.registerLithaCoffeeLoader=f,Object.defineProperties(a,{__esModule:{value:!0},[Symbol.toStringTag]:{value:"Module"}})}));
