import { validate, required, email, minLength } from '../data/validators'

describe('validators', () => {
  it('required rejects empty / spaces', () => {
    expect(required('Name')('   ')).toBe('Name is required')
    expect(required('Name')('Aman')).toBe('')
  })

  it('email accepts only valid addresses', () => {
    expect(email('aman@chitkara.edu.in')).toBe('')
    expect(email('aman@')).not.toBe('')
  })

  it('minLength checks the length', () => {
    expect(minLength(6)('12345')).not.toBe('')
    expect(minLength(6)('123456')).toBe('')
  })

  it('validate returns only the FIRST error of each field', () => {
    const errors = validate(
      { email: '', password: '123' },
      { email: [required('Email'), email], password: [required('Password'), minLength(6)] }
    )
    expect(errors.email).toBe('Email is required')
    expect(errors.password).toBe('Must be at least 6 characters')
  })
})
