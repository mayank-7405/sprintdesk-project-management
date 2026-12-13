// Small building blocks shared by every page.
import { useEffect, useRef, useState } from 'react'
import { BADGE_COLORS } from '../utils/constants'

export const Spinner = ({ label = 'Loading…' }) => (
  <div role="status" className="flex items-center justify-center gap-3 p-10 text-sm text-slate-500">
    <span className="size-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
    {label}
  </div>
)

export const ErrorMessage = ({ message, onRetry }) =>
  message ? (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
      <span>{message}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="font-medium underline">
          Try again
        </button>
      )}
    </div>
  ) : null

export const EmptyState = ({ title, children, action }) => (
  <div className="card px-6 py-12 text-center">
    <h2 className="font-semibold">{title}</h2>
    <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{children}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
)

export const Badge = ({ value, labels }) => (
  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${BADGE_COLORS[value]}`}>
    {labels[value]}
  </span>
)

export const ProgressBar = ({ value }) => (
  <div className="flex items-center gap-3">
    <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full bg-brand-600" style={{ width: `${value}%` }} />
    </div>
    <span className="w-10 text-right text-xs font-medium text-slate-600">{value}%</span>
  </div>
)

export const PageHeader = ({ title, subtitle, children }) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
    </div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </header>
)

export const Field = ({ label, children }) => (
  <label className="block text-sm font-medium text-slate-700">
    <span className="mb-1 block">{label}</span>
    {children}
  </label>
)

export const Options = ({ items }) =>
  Object.entries(items).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ))

/** Native <dialog>: focus stays inside and Escape closes it without extra code. */
export function Modal({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto max-h-[90vh] w-[min(34rem,calc(100vw-2rem))] rounded-xl p-0 shadow-xl backdrop:bg-slate-900/40"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <h2 className="font-semibold break-words">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="text-xl leading-none text-slate-400 hover:text-slate-700">
          ×
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  )
}

export function ConfirmModal({ title, message, confirmLabel = 'Delete', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)
  const confirm = async () => {
    setBusy(true)
    await onConfirm()
    setBusy(false)
  }

  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-slate-600">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn-danger" onClick={confirm} disabled={busy}>
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

/** Form that disables its button while saving and shows the server's error message. */
export function Form({ onSubmit, submitLabel, children, className = 'space-y-4' }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    setBusy(true)
    setError('')
    try {
      await onSubmit(Object.fromEntries(new FormData(form)), form)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className={className}>
      <ErrorMessage message={error} />
      {children}
      <button type="submit" className="btn-primary w-full" disabled={busy}>
        {busy ? 'Please wait…' : submitLabel}
      </button>
    </form>
  )
}
