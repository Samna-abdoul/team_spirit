import { createMachineMarkup } from './machine.svg.js';
import { createLoaderStyles } from './styles.css.js';

export const LITHA_TAG_NAME = 'litha-coffee-loader';

export const DEFAULT_MESSAGES = [
  'Torréfaction artisanale aux granulés de bois…',
  'Les grains fraîchement moulus libèrent leurs arômes…',
  'Le café arrive en voilier-cargo jusqu’à votre tasse…',
  'On chauffe l’eau à 92 °C pour révéler la crema…',
  'L’odeur du café chaud embaume déjà la pause…',
];

export const DRINK_LABELS = {
  espresso: 'Espresso',
  long: 'Café Long',
  cappuccino: 'Cappuccino',
};

// v0.2 — petites phrases quand le visiteur ajoute des sucres pendant l'attente
export const SUGAR_JOKES = [
  'Un sucre ? Excellent choix.',
  'Deux sucres. On ne juge pas.',
  'Trois sucres ! La machine hausse un sourcil.',
  'Quatre sucres… c’est encore du café ?',
  'Cinq sucres ! Votre dentiste vient de frissonner.',
  'Le sucrier est vide. La machine fait grève.',
];
const MAX_SUGAR = 6;

const READY_COPY = {
  espresso: {
    title: 'Votre Espresso Litha est prêt ! Bonne dégustation ☕',
    sub: 'Crema dorée, arômes intenses et chaleur réconfortante — savourez l’instant.',
  },
  long: {
    title: 'Votre Café Long Litha est prêt ! Bonne dégustation ☕',
    sub: 'Doux, généreux et délicatement boisé — prenez le temps d’en profiter.',
  },
  cappuccino: {
    title: 'Votre Cappuccino Litha est prêt ! Bonne dégustation ☕',
    sub: 'Mousse veloutée et cœur espresso onctueux — un vrai moment de plaisir.',
  },
};

function playReadyChime() {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.06, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.27);
    });

    window.setTimeout(() => {
      if (typeof ctx.close === 'function') {
        ctx.close().catch(() => {});
      }
    }, 500);
  } catch {
    // Ignore audio errors when autoplay is blocked.
  }
}

const BaseHTMLElement = typeof HTMLElement !== 'undefined' ? HTMLElement : class {};

export class LithaCoffeeLoaderElement extends BaseHTMLElement {
  static get observedAttributes() {
    return ['open', 'mode', 'drink', 'progress', 'reduced-motion'];
  }

  constructor() {
    super();
    this._state = 'idle'; // 'idle' | 'brewing' | 'ready'
    this._mode = 'indeterminate';
    this._drink = 'espresso';
    this._progress = 0;
    this._messages = [...DEFAULT_MESSAGES];
    this._messageIndex = 0;
    this._reducedMotionOverride = null;
    this._soundEnabled = false;
    this._muted = false;
    this._readyDelay = 600;
    this._subtitle = 'Litha Espresso • Éco-torréfaction';
    this._readyTitle = null;
    this._readySub = null;
    this._sugarCount = 0;
    this._sugarJokes = SUGAR_JOKES;
    this._sugarIncluded = '({n} sucre(s) inclus)';

    this._messageTimer = null;
    this._closeTimer = null;
    this._previousFocus = null;
    this._previousOverflow = null;
    this._scrollLocked = false;

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onCloseClick = () => this.close('user');
    this._onSoundClick = () => this._toggleMute();
    this._onSugarClick = () => this.addSugar();

    if (typeof this.attachShadow === 'function') {
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `
        <style>${createLoaderStyles()}</style>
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

            ${createMachineMarkup()}

            <div class="litha-status" aria-live="polite" aria-atomic="true">
              <p class="litha-message">${DEFAULT_MESSAGES[0]}</p>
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
      `;

      this._overlay = root.querySelector('.litha-overlay');
      this._dialog = root.querySelector('.litha-dialog');
      this._pill = root.querySelector('.litha-pill');
      this._messageEl = root.querySelector('.litha-message');
      this._subEl = root.querySelector('.litha-sub');
      this._progressBarEl = root.querySelector('.litha-progress-track');
      this._percentEl = root.querySelector('.litha-percent');
      this._closeBtn = root.querySelector('.litha-close-btn');
      this._soundBtn = root.querySelector('.litha-sound-btn');
      this._sugarBtn = root.querySelector('.litha-sugar-btn');
      this._sugarCountEl = root.querySelector('.litha-sugar-count');
      this._sugarLabelEl = root.querySelector('.litha-sugar-label');
      this._sugarLayer = root.querySelector('.litha-sugar-layer');
      this._sugarBtn.addEventListener('click', this._onSugarClick);

      this._closeBtn.addEventListener('click', this._onCloseClick);
      this._soundBtn.addEventListener('click', this._onSoundClick);
    }
  }

  disconnectedCallback() {
    this._clearTimers();
    this._unlockScroll();
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this._onKeyDown, true);
    }
  }

  attributeChangedCallback(name, _oldValue, newValue) {
    if (name === 'drink' && newValue) {
      this.setDrink(newValue);
    } else if (name === 'mode' && newValue) {
      this._mode = newValue === 'determinate' ? 'determinate' : 'indeterminate';
      this._syncUI();
    } else if (name === 'progress' && newValue !== null) {
      this.setProgress(Number(newValue));
    } else if (name === 'reduced-motion') {
      this.setReducedMotion(newValue === null ? null : newValue !== 'false');
    } else if (name === 'open') {
      if (newValue !== null && this._state === 'idle') {
        this.open({ determinate: this._mode === 'determinate' });
      } else if (newValue === null && this._state !== 'idle') {
        this.close('attribute');
      }
    }
  }

  _prefersReducedMotion() {
    if (this._reducedMotionOverride !== null) {
      return Boolean(this._reducedMotionOverride);
    }
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  }

  setColors(colors = {}) {
    if (!colors || typeof colors !== 'object') return;
    const map = {
      primary: '--litha-primary',
      primaryDark: '--litha-primary-dark',
      secondary: '--litha-secondary',
      coffee: '--litha-coffee',
      crema: '--litha-crema',
      surface: '--litha-surface',
      text: '--litha-text',
      backdrop: '--litha-backdrop',
    };
    Object.entries(map).forEach(([key, cssVar]) => {
      if (colors[key]) {
        this.style.setProperty(cssVar, String(colors[key]));
      }
    });
  }

  setDrink(drink) {
    const normalized = DRINK_LABELS[drink] ? drink : 'espresso';
    this._drink = normalized;
    this._syncUI();
  }

  setMessages(messages) {
    if (Array.isArray(messages) && messages.length > 0) {
      this._messages = messages.map(String);
    } else {
      this._messages = [...DEFAULT_MESSAGES];
    }
    this._messageIndex = 0;
    this._updateMessageText();
  }

  setReducedMotion(flag) {
    this._reducedMotionOverride = flag === null ? null : Boolean(flag);
    this._syncUI();
    if (this._state === 'brewing') {
      this._restartMessageRotation();
    }
  }

  setSound(enabled) {
    this._soundEnabled = Boolean(enabled);
    if (this._soundBtn) {
      this._soundBtn.hidden = !this._soundEnabled;
      this._soundBtn.setAttribute('aria-pressed', String(this._muted));
      this._soundBtn.textContent = this._muted ? '✕♪' : '♪';
    }
  }

  _toggleMute() {
    this._muted = !this._muted;
    this.setSound(this._soundEnabled);
  }

  open(options = {}) {
    this._clearCloseTimer();

    if (options.drink) this.setDrink(options.drink);
    if (options.messages) this.setMessages(options.messages);
    if (options.colors) this.setColors(options.colors);
    if (typeof options.sound === 'boolean') this.setSound(options.sound);
    if (typeof options.reducedMotion === 'boolean') {
      this._reducedMotionOverride = options.reducedMotion;
    }
    if (typeof options.readyDelay === 'number' && options.readyDelay >= 0) {
      this._readyDelay = options.readyDelay;
    }
    if (typeof options.subtitle === 'string') this._subtitle = options.subtitle;
    if (typeof options.readyTitle === 'string') this._readyTitle = options.readyTitle;
    if (typeof options.readySub === 'string') this._readySub = options.readySub;
    if (this._sugarBtn) this._sugarBtn.hidden = options.sugar === false;
    if (Array.isArray(options.sugarJokes) && options.sugarJokes.length) this._sugarJokes = options.sugarJokes.map(String);
    if (typeof options.sugarIncluded === 'string') this._sugarIncluded = options.sugarIncluded;
    if (typeof options.sugarLabel === 'string' && this._sugarLabelEl) this._sugarLabelEl.textContent = options.sugarLabel;

    this._mode = options.determinate ? 'determinate' : 'indeterminate';

    if (this._state === 'idle') {
      if (typeof document !== 'undefined') {
        this._previousFocus =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
        document.addEventListener('keydown', this._onKeyDown, true);
      }
      this._lockScroll();
      this._progress = this._mode === 'determinate' ? 0 : 12;
      this._messageIndex = 0;
      this._resetSugar();
    }

    this._state = 'brewing';
    this._syncUI();
    this._updateMessageText();
    this._restartMessageRotation();

    if (this._dialog && typeof this._dialog.focus === 'function') {
      this._dialog.focus({ preventScroll: true });
    }
  }

  setProgress(value) {
    const numeric = Number.isFinite(Number(value)) ? Number(value) : 0;
    const clamped = Math.max(0, Math.min(100, Math.round(numeric)));
    this._progress = clamped;
    this._syncUI();

    if (this._mode === 'determinate' && this._state === 'brewing' && clamped >= 100) {
      this.finish();
    }
  }

  finish() {
    if (this._state === 'idle') return;
    if (this._state === 'ready') return;

    this._clearMessageTimer();
    this._state = 'ready';
    this._progress = 100;
    this._syncUI();

    if (this._messageEl) {
      const readyCopy = READY_COPY[this._drink] || READY_COPY.espresso;
      let title = this._readyTitle || readyCopy.title;
      if (this._sugarCount > 0) {
        title += ' ' + this._sugarIncluded.split('{n}').join(String(this._sugarCount));
      }
      this._messageEl.textContent = title;
      if (this._subEl) {
        this._subEl.textContent = this._readySub || readyCopy.sub;
      }
    }

    if (this._soundEnabled && !this._muted) {
      playReadyChime();
    }

    const delay = this._prefersReducedMotion()
      ? Math.min(this._readyDelay, 220)
      : this._readyDelay;

    this._clearCloseTimer();
    this._closeTimer = window.setTimeout(() => {
      this.close('complete');
    }, delay);
  }

  close(reason = 'api') {
    if (this._state === 'idle' && !this._scrollLocked) return;

    this._clearTimers();
    this._state = 'idle';
    this._syncUI();
    this._unlockScroll();

    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this._onKeyDown, true);
    }

    if (this._previousFocus && typeof this._previousFocus.focus === 'function') {
      try {
        this._previousFocus.focus({ preventScroll: true });
      } catch {
        // Ignore if element was removed from DOM.
      }
    }
    this._previousFocus = null;

    if (typeof this.dispatchEvent === 'function' && typeof CustomEvent !== 'undefined') {
      this.dispatchEvent(new CustomEvent('litha:close', { detail: { reason } }));
    }
  }

  _restartMessageRotation() {
    this._clearMessageTimer();
    if (this._prefersReducedMotion() || this._messages.length <= 1) return;

    this._messageTimer = window.setInterval(() => {
      if (this._state !== 'brewing') return;
      this._messageIndex = (this._messageIndex + 1) % this._messages.length;
      this._updateMessageText();
    }, 2000);
  }

  _updateMessageText() {
    if (!this._messageEl || this._state === 'ready') return;
    this._messageEl.textContent = this._messages[this._messageIndex] || DEFAULT_MESSAGES[0];
    if (this._subEl) {
      this._subEl.textContent = this._subtitle;
    }
  }

  /**
   * v0.2 — mini-jeu pendant l'attente : on peut ajouter des sucres.
   * Le cube tombe dans la tasse et la machine réagit avec humour.
   */
  addSugar() {
    if (this._state !== 'brewing') return;
    if (this._sugarCount >= MAX_SUGAR) return;
    this._sugarCount += 1;

    if (this._sugarLayer && typeof document !== 'undefined') {
      const cube = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      const offset = ((this._sugarCount * 37) % 30) - 15;
      cube.setAttribute('x', String(124 + offset));
      cube.setAttribute('y', '112');
      cube.setAttribute('width', '11');
      cube.setAttribute('height', '11');
      cube.setAttribute('rx', '2');
      cube.setAttribute('class', 'litha-sugar-cube');
      this._sugarLayer.appendChild(cube);
      window.setTimeout(() => cube.remove(), 1200);
    }

    if (this._sugarCountEl) {
      this._sugarCountEl.textContent = `(${this._sugarCount})`;
    }
    if (this._messageEl) {
      const jokes = this._sugarJokes;
      this._messageEl.textContent = jokes[Math.min(this._sugarCount, jokes.length) - 1];
    }
    if (this._sugarBtn && this._sugarCount >= MAX_SUGAR) {
      this._sugarBtn.disabled = true;
    }
    // On relance la rotation pour laisser le temps de lire la blague
    this._restartMessageRotation();

    if (typeof this.dispatchEvent === 'function' && typeof CustomEvent !== 'undefined') {
      this.dispatchEvent(new CustomEvent('litha:sugar', { detail: { count: this._sugarCount } }));
    }
  }

  _resetSugar() {
    this._sugarCount = 0;
    if (this._sugarCountEl) this._sugarCountEl.textContent = '';
    if (this._sugarBtn) this._sugarBtn.disabled = false;
    if (this._sugarLayer) this._sugarLayer.innerHTML = '';
  }

  _syncUI() {
    if (!this._overlay) return;

    const isOpen = this._state !== 'idle';
    const reduced = this._prefersReducedMotion();

    this._overlay.setAttribute('data-open', String(isOpen));
    this._overlay.setAttribute('data-mode', this._mode);
    this._overlay.setAttribute('data-state', this._state);
    this._overlay.setAttribute('data-drink', this._drink);
    this._overlay.setAttribute('data-reduced-motion', String(reduced));

    this.style.setProperty('--litha-progress', String(this._progress));

    if (this._pill) {
      this._pill.textContent = DRINK_LABELS[this._drink] || 'Espresso';
    }

    if (this._progressBarEl) {
      if (this._mode === 'determinate' || this._state === 'ready') {
        this._progressBarEl.setAttribute('aria-valuenow', String(this._progress));
        this._progressBarEl.removeAttribute('aria-valuetext');
      } else {
        this._progressBarEl.removeAttribute('aria-valuenow');
        this._progressBarEl.setAttribute('aria-valuetext', 'Préparation en cours');
      }
    }

    if (this._percentEl) {
      if (this._state === 'ready') {
        this._percentEl.textContent = '100 % — Bonne dégustation !';
      } else if (this._mode === 'determinate') {
        this._percentEl.textContent = `${this._progress} %`;
      } else {
        this._percentEl.textContent = 'Extraction en cours…';
      }
    }
  }

  _lockScroll() {
    if (this._scrollLocked || typeof document === 'undefined' || !document.body) return;
    this._previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this._scrollLocked = true;
  }

  _unlockScroll() {
    if (!this._scrollLocked || typeof document === 'undefined' || !document.body) return;
    document.body.style.overflow = this._previousOverflow || '';
    this._previousOverflow = null;
    this._scrollLocked = false;
  }

  _handleKeyDown(event) {
    if (this._state === 'idle') return;

    if (event.key === 'Escape') {
      event.preventDefault();
      this.close('escape');
      return;
    }

    if (event.key !== 'Tab' || !this.shadowRoot) return;

    const focusables = Array.from(
      this.shadowRoot.querySelectorAll('button:not([hidden]):not([disabled])')
    );

    if (focusables.length === 0) {
      event.preventDefault();
      return;
    }

    const active = this.shadowRoot.activeElement;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey) {
      if (active === first || !focusables.includes(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !focusables.includes(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  _clearMessageTimer() {
    if (this._messageTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this._messageTimer);
      this._messageTimer = null;
    }
  }

  _clearCloseTimer() {
    if (this._closeTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this._closeTimer);
      this._closeTimer = null;
    }
  }

  _clearTimers() {
    this._clearMessageTimer();
    this._clearCloseTimer();
  }
}

export function registerLithaCoffeeLoader() {
  if (typeof window === 'undefined' || typeof customElements === 'undefined') {
    return false;
  }
  if (!customElements.get(LITHA_TAG_NAME)) {
    customElements.define(LITHA_TAG_NAME, LithaCoffeeLoaderElement);
  }
  return true;
}
