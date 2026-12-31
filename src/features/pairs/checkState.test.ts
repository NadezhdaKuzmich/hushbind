import { clearCheckState, loadCheckState, saveCheckState } from './checkState'

const STATE = { failures: 1, lockedAt: 1_800_000_000.5, lastAcceptedStep: 60_000_000 }

describe('check state', () => {
  it('saves, loads and clears the state of one pair', () => {
    saveCheckState('mom', STATE)
    expect(loadCheckState('mom')).toEqual(STATE)
    expect(loadCheckState('dad')).toBeUndefined()
    clearCheckState('mom')
    expect(loadCheckState('mom')).toBeUndefined()
  })

  it.each([
    ['broken JSON', '{'],
    ['not an object', '3'],
    ['negative failures', JSON.stringify({ ...STATE, failures: -1 })],
    ['a fraction of a step', JSON.stringify({ ...STATE, lastAcceptedStep: 1.5 })],
    ['a string for the lock time', JSON.stringify({ ...STATE, lockedAt: 'soon' })],
  ])('ignores %s in storage', (_case, raw) => {
    localStorage.setItem('hushbind:check:mom', raw)
    expect(loadCheckState('mom')).toBeUndefined()
  })
})
