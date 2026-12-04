import {
  DEFAULT_MESSAGES,
  DRINK_LABELS,
  LITHA_TAG_NAME,
  LithaCoffeeLoaderElement,
  SUGAR_JOKES,
  registerLithaCoffeeLoader,
} from './litha-coffee-loader.js';
import { CoffeeLoader } from './CoffeeLoader.js';

// Auto-register custom element safely in browser environments (no-op in SSR).
registerLithaCoffeeLoader();

export {
  CoffeeLoader,
  DEFAULT_MESSAGES,
  DRINK_LABELS,
  LITHA_TAG_NAME,
  LithaCoffeeLoaderElement,
  SUGAR_JOKES,
  registerLithaCoffeeLoader,
};

export default CoffeeLoader;
