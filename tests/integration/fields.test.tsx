// @vitest-environment jsdom
import { it, expect } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { useState } from 'react'
import { Time } from '../../src/components/Fields'
function Example() {
  const [pace, set] = useState(0)
  return (
    <>
      <Time label="Pace" value={pace} change={set} required />
      <output>{pace}</output>
    </>
  )
}
it('validates clock boundaries with an accessible label', () => {
  const view = render(<Example />)
  const input = view.getByLabelText('Pace (m:ss)') as HTMLInputElement
  fireEvent.change(input, { target: { value: '7:30' } })
  expect(view.getByRole('status').textContent).toBe('450')
  expect(input.checkValidity()).toBe(true)
  fireEvent.change(input, { target: { value: '9:79' } })
  expect(input.checkValidity()).toBe(false)
})
