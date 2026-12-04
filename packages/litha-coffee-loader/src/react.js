import { useCallback, useEffect, useRef, useState } from 'react';
import { CoffeeLoader } from './index.js';

/**
 * React hook returning stable controls for a single CoffeeLoader instance.
 * Safe under React 18 StrictMode double-effect execution.
 */
export function useCoffeeLoader(defaultOptions = {}) {
  const loaderRef = useRef(null);
  const optionsRef = useRef(defaultOptions);
  const [isLoading, setIsLoading] = useState(false);

  optionsRef.current = defaultOptions;

  useEffect(() => {
    const instance = new CoffeeLoader({
      ...optionsRef.current,
      onClose: (reason) => {
        setIsLoading(false);
        if (typeof optionsRef.current?.onClose === 'function') {
          optionsRef.current.onClose(reason);
        }
      },
    });
    loaderRef.current = instance;

    return () => {
      instance.destroy();
      loaderRef.current = null;
    };
  }, []);

  const start = useCallback((runOptions) => {
    setIsLoading(true);
    loaderRef.current?.start({ ...optionsRef.current, ...runOptions });
  }, []);

  const stop = useCallback(() => {
    loaderRef.current?.stop();
  }, []);

  const setProgress = useCallback((value) => {
    loaderRef.current?.setProgress(value);
  }, []);

  const setDrink = useCallback((drink) => {
    loaderRef.current?.setDrink(drink);
  }, []);

  return {
    start,
    stop,
    setProgress,
    setDrink,
    isLoading,
  };
}

/**
 * Declarative React wrapper around CoffeeLoader.
 */
export function LithaLoader({
  loading = false,
  progress,
  drink = 'espresso',
  messages,
  colors,
  sound = false,
  reducedMotion,
  readyDelay,
  onClose,
}) {
  const loaderRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const instance = new CoffeeLoader({
      drink,
      messages,
      colors,
      sound,
      reducedMotion,
      readyDelay,
      onClose: (reason) => onCloseRef.current?.(reason),
    });
    loaderRef.current = instance;

    return () => {
      instance.destroy();
      loaderRef.current = null;
    };
    // Lifecycle managed on mount/unmount; dynamic props sync in dedicated effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isDeterminate = typeof progress === 'number';
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    const instance = loaderRef.current;
    if (!instance) return;

    if (loading) {
      instance.start({
        determinate: isDeterminate,
        drink,
        messages,
        colors,
        sound,
        reducedMotion,
        readyDelay,
      });
      if (typeof progressRef.current === 'number') {
        instance.setProgress(progressRef.current);
      }
    } else {
      instance.stop();
    }
  }, [loading, isDeterminate, drink, messages, colors, sound, reducedMotion, readyDelay]);

  useEffect(() => {
    if (loading && typeof progress === 'number') {
      loaderRef.current?.setProgress(progress);
    }
  }, [loading, progress]);

  return null;
}
