import { Trans, useLingui } from '@lingui/react/macro'
import { ButtonLink } from '../../components/Button'
import { AppPage } from '../../layout'
import { toHref } from '../../router'
import { VaultBoundary } from '../pairs'
import { RulesIntro } from '../rules'
import { ContactList } from './ContactList'
import { InstallTip } from './InstallTip'

/** Home screen of the app: people you are paired with. */
export function ContactsPage() {
  const { t } = useLingui()
  return (
    <AppPage
      title={t`My contacts`}
      lead={
        <Trans>
          People you’ve paired with. Each pair has its own codes, and the secret never leaves this
          device.
        </Trans>
      }
    >
      <ButtonLink href={toHref({ name: 'pair', mode: 'choose' })}>
        <Trans>Pair with someone</Trans>
      </ButtonLink>
      <RulesIntro />
      <VaultBoundary>
        <ContactList />
      </VaultBoundary>
      <InstallTip />
    </AppPage>
  )
}
