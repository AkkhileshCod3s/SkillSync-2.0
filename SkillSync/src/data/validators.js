// Small reusable validation rules. Each rule gets the value and returns
// an error message ('' means the value is fine).
export const required = (label) => (value) => (value && String(value).trim() ? '' : `${label} is required`)

export const email = (value) => (/^\S+@\S+\.\S+$/.test((value || '').trim()) ? '' : 'Enter a valid email address')

export const minLength = (n) => (value) => ((value || '').length >= n ? '' : `Must be at least ${n} characters`)

// validate(values, rules) -> { fieldName: 'first error message' }
// Example: validate({ email: 'x' }, { email: [required('Email'), email] })
export function validate(values, rules) {
  const errors = {}
  for (const [field, checks] of Object.entries(rules)) {
    for (const check of checks) {
      const message = check(values[field])
      if (message) {
        errors[field] = message
        break // show only the first problem of each field
      }
    }
  }
  return errors
}
