import { i18n } from '@lingui/core'
import { I18nProvider } from '@lingui/react'
import { lazy, Suspense } from 'react'
import { ErrorBoundary } from './components/ErrorBoundary'
import { LandingPage } from './features/landing'
import { NotFoundPage } from './features/not-found'
import { AppCrash, ClockWarning, PageLoading, SiteFooter, SiteHeader } from './layout'
import { MAIN_ID, parseRoute, toHref, useHash, useNavigationFocus, type Route } from './router'

// App screens load on demand: landing visitors don't download IndexedDB and pairing code
const ContactsPage = lazy(async () => {
  const { ContactsPage } = await import('./features/contacts')
  return { default: ContactsPage }
})
const ProvePage = lazy(async () => {
  const { ProvePage } = await import('./features/prove')
  return { default: ProvePage }
})
const PairPage = lazy(async () => {
  const { PairPage } = await import('./features/pair')
  return { default: PairPage }
})
const RulesPage = lazy(async () => {
  const { RulesPage } = await import('./features/rules')
  return { default: RulesPage }
})
const CheckPage = lazy(async () => {
  const { CheckPage } = await import('./features/check')
  return { default: CheckPage }
})

/** Route → screen. A new route without a case here fails lint (switch-exhaustiveness-check). */
function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'landing':
      return <LandingPage />
    case 'contacts':
      return <ContactsPage />
    case 'rules':
      return <RulesPage />
    case 'pair':
      return <PairPage mode={route.mode} />
    case 'prove':
      // key: another contact = a fresh screen, no state carried over from the previous one
      return <ProvePage key={route.pairId} pairId={route.pairId} />
    case 'check':
      return <CheckPage key={route.pairId} pairId={route.pairId} />
    case 'notFound':
      return <NotFoundPage />
  }
}

/** App shell: providers, layout and hash routing. */
export function App() {
  const hash = useHash()
  useNavigationFocus(hash)
  const route = parseRoute(hash)
  // One key per screen (not per hash): moving to another screen clears a crash,
  // while landing anchors (#how → #why) don't remount the landing
  const screenKey = route.name === 'landing' ? 'landing' : toHref(route)

  return (
    <I18nProvider i18n={i18n}>
      <SiteHeader route={route} />
      <main id={MAIN_ID} tabIndex={-1}>
        <ClockWarning />
        <ErrorBoundary key={screenKey} fallback={() => <AppCrash />}>
          <Suspense fallback={<PageLoading />}>
            <Screen route={route} />
          </Suspense>
        </ErrorBoundary>
      </main>
      <SiteFooter />
    </I18nProvider>
  )
}
