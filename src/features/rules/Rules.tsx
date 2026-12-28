import { Trans } from '@lingui/react/macro'
import styles from './Rules.module.css'

/**
 * The three rules (threat model T5). Short and in the imperative: under pressure nobody
 * remembers an explanation.
 */
export function Rules() {
  return (
    <ol className={styles.rules}>
      <li className={styles.rule}>
        <strong className={styles.ruleTitle}>
          <Trans>The caller proves.</Trans>
        </strong>{' '}
        <Trans>
          Someone calls and says it’s them? Ask for their code and check it here. Never the other
          way round.
        </Trans>
      </li>
      <li className={styles.rule}>
        <strong className={styles.ruleTitle}>
          <Trans>Your code only on a call you started.</Trans>
        </strong>{' '}
        <Trans>
          If a caller asks for your code, hang up: scammers ask for codes to pass them on.
        </Trans>
      </li>
      <li className={styles.rule}>
        <strong className={styles.ruleTitle}>
          <Trans>In doubt? Call back.</Trans>
        </strong>{' '}
        <Trans>Hang up and call the number you already know. A real person won’t mind.</Trans>
      </li>
    </ol>
  )
}
