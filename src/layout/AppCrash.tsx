import { Trans, useLingui } from '@lingui/react/macro'
import { Button } from '../components/Button'
import { AppPage } from './AppPage'

/**
 * Last-resort screen when a screen fails to render or its code fails to load. The usual cause
 * after a deploy: an open old page asks for a file the new version no longer has. A reload
 * picks up the new version. Nothing on the device is lost: the vault is in IndexedDB.
 */
export function AppCrash() {
  const { t } = useLingui()
  return (
    <AppPage
      title={t`Something went wrong`}
      lead={
        <Trans>
          Reload the page. If Hushbind was just updated, this loads the new version. Your contacts
          stay on this device.
        </Trans>
      }
    >
      <Button
        onClick={() => {
          window.location.reload()
        }}
      >
        <Trans>Reload</Trans>
      </Button>
    </AppPage>
  )
}
