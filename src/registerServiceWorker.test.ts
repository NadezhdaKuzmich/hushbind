import { registerServiceWorker } from './registerServiceWorker'

function installServiceWorkerApi() {
  const register = vi.fn(() => Promise.resolve({}))
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { register } })
  return register
}

function setReadyState(state: DocumentReadyState) {
  Object.defineProperty(document, 'readyState', { configurable: true, value: state })
}

describe('registerServiceWorker', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    Reflect.deleteProperty(navigator, 'serviceWorker')
    Reflect.deleteProperty(document, 'readyState')
  })

  it('does nothing in development', () => {
    vi.stubEnv('PROD', false)
    const register = installServiceWorkerApi()
    registerServiceWorker()
    expect(register).not.toHaveBeenCalled()
  })

  it('does nothing without service worker support', () => {
    vi.stubEnv('PROD', true)
    expect(() => {
      registerServiceWorker()
    }).not.toThrow()
  })

  it('registers right away when the page has already loaded', () => {
    vi.stubEnv('PROD', true)
    vi.stubEnv('BASE_URL', '/hushbind/')
    setReadyState('complete')
    const register = installServiceWorkerApi()
    registerServiceWorker()
    // Resolved against the page: the Trusted Types policy returns a full URL
    expect(register).toHaveBeenCalledWith(new URL('/hushbind/sw.js', document.baseURI).href, {
      scope: '/hushbind/',
    })
  })

  it('waits for load while the page is still loading', () => {
    vi.stubEnv('PROD', true)
    setReadyState('loading')
    const register = installServiceWorkerApi()
    registerServiceWorker()
    expect(register).not.toHaveBeenCalled()
    window.dispatchEvent(new Event('load'))
    expect(register).toHaveBeenCalledOnce()
  })
})
