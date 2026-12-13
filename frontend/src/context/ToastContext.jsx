import { createContext, useCallback, useContext, useState } from 'react'

const ToastContext = createContext(null)
export const useToast = () => useContext(ToastContext)

/** Short success and error messages in the corner of the screen. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const toast = useCallback((message, type = 'success') => {
    const id = crypto.randomUUID()
    setToasts((list) => [...list, { id, message, type }])
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4000)
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div aria-live="polite" className="fixed right-4 bottom-4 left-4 z-50 flex flex-col items-end gap-2 sm:left-auto">
        {toasts.map((t) => (
          <p
            key={t.id}
            className={`rounded-lg px-4 py-2.5 text-sm text-white shadow-lg ${t.type === 'error' ? 'bg-red-600' : 'bg-slate-900'}`}
          >
            {t.message}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
