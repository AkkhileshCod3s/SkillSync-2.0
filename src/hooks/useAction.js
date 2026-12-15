import { useState } from 'react'
import { useToast } from '../ToastContext'

// Custom hook for button actions: runs an AppContext action, shows a
// success/error toast and exposes `busy` so buttons can disable themselves.
//   const { busy, run } = useAction()
//   await run(() => actions.cancelSession(id), 'Session cancelled.')
// Returns the action result so the caller can react to success.
export default function useAction() {
  const toast = useToast()
  const [busy, setBusy] = useState(false)

  const run = async (call, successMessage) => {
    if (busy) return { ok: false }
    setBusy(true)
    try {
      const res = await call()
      if (res?.ok) {
        if (successMessage) toast.success(successMessage)
      } else {
        toast.error(res?.error || 'Something went wrong.')
      }
      return res
    } catch (error) {
      toast.error(error?.message || 'Something went wrong.')
      return { ok: false, error: error?.message }
    } finally {
      setBusy(false)
    }
  }

  return { busy, run }
}