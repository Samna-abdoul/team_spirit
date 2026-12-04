import type { CoffeeDrink, CoffeeLoaderOptions, LithaColors, StartOptions } from './index';

export interface UseCoffeeLoaderReturn {
  start: (options?: StartOptions) => void;
  stop: () => void;
  setProgress: (value: number) => void;
  setDrink: (drink: CoffeeDrink) => void;
  isLoading: boolean;
}

export interface LithaLoaderProps {
  loading?: boolean;
  progress?: number;
  drink?: CoffeeDrink;
  messages?: string[];
  colors?: LithaColors;
  sound?: boolean;
  reducedMotion?: boolean;
  readyDelay?: number;
  onClose?: (reason: string) => void;
}

export declare function useCoffeeLoader(defaultOptions?: CoffeeLoaderOptions): UseCoffeeLoaderReturn;
export declare function LithaLoader(props: LithaLoaderProps): null;
