import { act, render, screen } from '../test/utils'
import { ClockWarning } from './ClockWarning'

// Render and the measurement both inside act: the answer arrives after the first render
async function renderWith(skew: number | null) {
  await act(async () => {
    render(<ClockWarning measure={() => Promise.resolve(skew)} />)
    await Promise.resolve()
  })
}

describe('ClockWarning', () => {
  it.each([null, 0, 29_999, -29_999])('says nothing when the skew is %o', async (skew) => {
    await renderWith(skew)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('names the minutes when the clock is 5 minutes behind', async () => {
    await renderWith(-5 * 60_000)
    expect(screen.getByRole('status')).toHaveTextContent(
      'This phone’s clock is off by 5 minutes. Codes won’t match: turn on automatic date and time in Settings.',
    )
  })

  it('names the seconds under a minute and a half, ahead too', async () => {
    await renderWith(45_000)
    expect(screen.getByRole('status')).toHaveTextContent('off by 45 seconds.')
  })

  it('stays quiet with the default check in unit tests: there is no network', async () => {
    await act(async () => {
      render(<ClockWarning />)
      await Promise.resolve()
    })
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })
})
