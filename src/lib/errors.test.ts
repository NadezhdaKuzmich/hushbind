import { errorName } from './errors'

describe('errorName', () => {
  it.each([
    [new DOMException('x', 'ConstraintError'), 'ConstraintError'],
    [new TypeError('x'), 'TypeError'],
    // Looks like an error from another realm: a plain object with a name
    [{ name: 'DataError', message: 'x' }, 'DataError'],
    ['just a string', ''],
    [null, ''],
    [undefined, ''],
  ])('%o → %j', (error, name) => {
    expect(errorName(error)).toBe(name)
  })
})
