import { useState } from 'react'
import { validate } from '../data/validators'

// Custom hook for controlled forms: keeps the values, field errors,
// server error and "submitting" flag in one place.
//   onSubmit(form) must return { ok, error } (the AppContext actions do).
export default function useForm(initial, rules, onSubmit) {
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const setField = (name) => (e) => {
    const value = e.target.value
    setForm((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: '' }))
    if (serverError) setServerError('')
  }

  const submit = async (e) => {
    e.preventDefault()
    if (submitting) return

    setServerError('')
    const found = validate(form, rules)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      const res = await onSubmit(form)
      if (!res?.ok) {
        setServerError(res?.error || 'Something went wrong. Please try again.')
      }
    } catch (error) {
      setServerError(error?.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return { form, errors, serverError, submitting, setField, submit }
}