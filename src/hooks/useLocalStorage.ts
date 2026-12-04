import { useEffect, useState } from 'react'

// Comme useState, mais la valeur est gardée dans le navigateur
// (le visiteur retrouve sa progression s'il revient).
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = window.localStorage.getItem(key)
      return saved ? (JSON.parse(saved) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // stockage plein ou bloqué : on continue sans sauvegarde
    }
  }, [key, value])

  return [value, setValue] as const
}
