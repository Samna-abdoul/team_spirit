import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useLang } from '../../i18n/LangContext'

// Pile des fenêtres ouvertes : seule celle du dessus réagit à Échap.
const openStack: symbol[] = []

type ModalProps = {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  size?: 'md' | 'lg'
}

// Fenêtre par-dessus le musée : Échap, clic à côté ou ×. Le focus clavier y entre puis revient.
export function Modal({ open, title, onClose, children, size = 'md' }: ModalProps) {
  const { t } = useLang()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const id = Symbol('modal')
    openStack.push(id)
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openStack[openStack.length - 1] === id) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      openStack.splice(openStack.indexOf(id), 1)
      previous?.focus()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-nuit/80 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`relative max-h-[88vh] w-full overflow-y-auto rounded-3xl border border-laiton/30 bg-nuit p-6 text-ivoire shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ${
              size === 'lg' ? 'max-w-4xl' : 'max-w-lg'
            }`}
            initial={{ y: 24, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 12, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={t('modal.close')}
              className="absolute end-4 top-4 rounded-full p-2 text-ivoire/60 hover:bg-laiton/15 hover:text-ivoire"
            >
              <X className="h-5 w-5" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
