import { Trans, useLingui } from '@lingui/react/macro'
import { ButtonLink } from '../../components/Button'
import { AppPage } from '../../layout'
import { toHref } from '../../router'
import { Rules } from './Rules'

/** The rules on their own screen, any time after the first visit. */
export function RulesPage() {
  const { t } = useLingui()
  return (
    <AppPage
      title={t`The three rules`}
      lead={<Trans>All you need to remember when a call feels urgent.</Trans>}
    >
      <Rules />
      <ButtonLink href={toHref({ name: 'contacts' })} variant="secondary">
        <Trans>Back to contacts</Trans>
      </ButtonLink>
    </AppPage>
  )
}
