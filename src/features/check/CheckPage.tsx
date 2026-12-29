import { useLingui } from '@lingui/react/macro'
import { AppPage } from '../../layout'
import { toHref } from '../../router'
import { MissingContact, usePair, VaultBoundary } from '../pairs'
import { CallerCheck } from './CallerCheck'

const contactsHref = toHref({ name: 'contacts' })

function CheckContent({ pairId }: { pairId: string }) {
  const pair = usePair(pairId)
  return pair ? <CallerCheck pair={pair} /> : <MissingContact />
}

/** "Check the caller": someone says they are this contact; their code decides. */
export function CheckPage({ pairId }: { pairId: string }) {
  const { t } = useLingui()
  return (
    <AppPage title={t`Check a caller`} back={{ href: contactsHref, label: t`Back to contacts` }}>
      <VaultBoundary>
        <CheckContent pairId={pairId} />
      </VaultBoundary>
    </AppPage>
  )
}
