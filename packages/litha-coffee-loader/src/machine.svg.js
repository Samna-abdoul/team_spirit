/**
 * Litha Espresso coffee machine SVG template.
 * Uses CSS custom properties for brand theming and pure transform/opacity targets for 60fps animation.
 */
export function createMachineMarkup() {
  return `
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
  `;
}
