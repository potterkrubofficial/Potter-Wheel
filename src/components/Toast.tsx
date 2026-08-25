import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useWheelStore } from '../store/useWheelStore'

export default function Toast() {
  const toast = useWheelStore((s) => s.toast)
  const hideToast = useWheelStore((s) => s.hideToast)

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(hideToast, 2200)
    return () => clearTimeout(id)
  }, [toast, hideToast])

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0, y: 12 }}
            className="rounded-full bg-slate-900/85 px-5 py-2.5 text-sm font-bold text-white shadow-lg backdrop-blur"
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
