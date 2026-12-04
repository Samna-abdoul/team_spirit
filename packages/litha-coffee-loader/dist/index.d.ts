export type CoffeeDrink = 'espresso' | 'long' | 'cappuccino';

export interface LithaColors {
  primary?: string;
  primaryDark?: string;
  secondary?: string;
  coffee?: string;
  crema?: string;
  surface?: string;
  text?: string;
  backdrop?: string;
}

export interface CoffeeLoaderOptions {
  drink?: CoffeeDrink;
  messages?: string[];
  colors?: LithaColors;
  container?: HTMLElement;
  sound?: boolean;
  reducedMotion?: boolean;
  readyDelay?: number;
  onClose?: (reason: string) => void;
  /** v0.2 — texte sous le message pendant l'extraction */
  subtitle?: string;
  /** v0.2 — titre et sous-titre affichés quand le café est prêt */
  readyTitle?: string;
  readySub?: string;
  /** v0.2 — affiche le bouton « + 1 sucre » (true par défaut) */
  sugar?: boolean;
  /** v0.2 — textes du mini-jeu du sucre (traductions) */
  sugarLabel?: string;
  sugarJokes?: string[];
  /** ex. "({n} sucre(s) inclus)" */
  sugarIncluded?: string;
  /** v0.2 — durée minimale d'affichage en ms (0 par défaut) */
  minDuration?: number;
}

export interface StartOptions extends CoffeeLoaderOptions {
  determinate?: boolean;
}

export declare const LITHA_TAG_NAME: 'litha-coffee-loader';
export declare const DEFAULT_MESSAGES: string[];
export declare const DRINK_LABELS: Record<CoffeeDrink, string>;
export declare const SUGAR_JOKES: string[];

export declare class LithaCoffeeLoaderElement extends HTMLElement {
  open(options?: StartOptions): void;
  close(reason?: string): void;
  finish(): void;
  setProgress(value: number): void;
  setDrink(drink: CoffeeDrink): void;
  setMessages(messages: string[]): void;
  setColors(colors: LithaColors): void;
  setReducedMotion(flag: boolean | null): void;
  setSound(enabled: boolean): void;
  addSugar(): void;
}

export declare class CoffeeLoader {
  constructor(options?: CoffeeLoaderOptions);
  start(options?: StartOptions): this;
  stop(): this;
  close(): this;
  setProgress(value: number): this;
  setDrink(drink: CoffeeDrink): this;
  setMessages(messages: string[]): this;
  setColors(colors: LithaColors): this;
  setReducedMotion(enabled: boolean | null): this;
  addSugar(): this;
  destroy(): void;
}

export declare function registerLithaCoffeeLoader(): boolean;

export default CoffeeLoader;
