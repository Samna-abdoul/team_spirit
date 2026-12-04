import {
  DEFAULT_MESSAGES,
  LITHA_TAG_NAME,
  registerLithaCoffeeLoader,
} from './litha-coffee-loader.js';

/**
 * High-level JavaScript controller for <litha-coffee-loader>.
 * Safe to import and instantiate in SSR environments (DOM access happens only on start()).
 */
export class CoffeeLoader {
  constructor(options = {}) {
    this.options = {
      drink: 'espresso',
      messages: [...DEFAULT_MESSAGES],
      colors: undefined,
      container: undefined,
      sound: false,
      reducedMotion: undefined,
      readyDelay: 800,
      minDuration: 0, // v0.2 : durée minimale d'affichage (ms), évite le « flash » si ça charge trop vite
      onClose: undefined,
      ...options,
    };
    this._element = null;
    this._isOpen = false;
    this._openedAt = 0;
    this._stopTimer = null;
    this._onElementClose = (event) => {
      this._isOpen = false;
      if (typeof this.options.onClose === 'function') {
        this.options.onClose(event?.detail?.reason ?? 'close');
      }
    };
  }

  _ensureElement() {
    if (typeof document === 'undefined') return null;

    registerLithaCoffeeLoader();

    if (!this._element) {
      const el = document.createElement(LITHA_TAG_NAME);
      el.addEventListener('litha:close', this._onElementClose);
      this._element = el;
    }

    const host = this.options.container || document.body;
    if (host && this._element.parentNode !== host) {
      host.appendChild(this._element);
    }

    return this._element;
  }

  /**
   * Starts and displays the coffee loader modal.
   * Calling start() multiple times while open updates options without creating duplicates.
   */
  start(runOptions = {}) {
    const el = this._ensureElement();
    if (!el) return this;

    const merged = {
      ...this.options,
      ...runOptions,
    };

    if (this._stopTimer) {
      clearTimeout(this._stopTimer);
      this._stopTimer = null;
    }
    if (typeof runOptions.minDuration === 'number') this.options.minDuration = runOptions.minDuration;
    if (!this._isOpen) this._openedAt = Date.now();
    this._isOpen = true;
    el.open(merged);
    return this;
  }

  /**
   * Updates fill progress (0..100) in determinate mode.
   * Automatically finishes and closes when progress reaches 100.
   */
  setProgress(value) {
    if (!this._element) return this;
    this._element.setProgress(value);
    return this;
  }

  /**
   * Completes the extraction ("Votre café est prêt !") and closes the modal.
   * Safe no-op if the loader has not been started.
   */
  stop() {
    if (!this._element || !this._isOpen) return this;
    const elapsed = Date.now() - this._openedAt;
    const wait = Math.max(0, (this.options.minDuration || 0) - elapsed);
    if (wait === 0) {
      this._element.finish();
    } else if (!this._stopTimer) {
      this._stopTimer = setTimeout(() => {
        this._stopTimer = null;
        this._element?.finish();
      }, wait);
    }
    return this;
  }

  /** v0.2 — ajoute un sucre (comme un clic sur « + 1 sucre »). */
  addSugar() {
    this._element?.addSugar();
    return this;
  }

  /**
   * Immediately closes the modal without the ready animation.
   */
  close() {
    if (!this._element) return this;
    this._isOpen = false;
    this._element.close('api');
    return this;
  }

  setDrink(drink) {
    this.options.drink = drink;
    if (this._element) {
      this._element.setDrink(drink);
    }
    return this;
  }

  setMessages(messages) {
    this.options.messages = messages;
    if (this._element) {
      this._element.setMessages(messages);
    }
    return this;
  }

  setColors(colors) {
    this.options.colors = { ...this.options.colors, ...colors };
    if (this._element) {
      this._element.setColors(this.options.colors);
    }
    return this;
  }

  setReducedMotion(enabled) {
    this.options.reducedMotion = enabled;
    if (this._element) {
      this._element.setReducedMotion(enabled);
    }
    return this;
  }

  destroy() {
    if (this._stopTimer) {
      clearTimeout(this._stopTimer);
      this._stopTimer = null;
    }
    if (this._element) {
      this._element.close('destroy');
      this._element.removeEventListener('litha:close', this._onElementClose);
      this._element.remove();
      this._element = null;
    }
    this._isOpen = false;
  }
}
