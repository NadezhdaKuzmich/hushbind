import { useState } from 'react'

/**
 * A "seen it" flag in localStorage. Not a secret, so not in the vault.
 * Storage can be switched off (private mode, settings) and then throws: the flag stays false
 * and the rules just show again.
 */
export function useSeenFlag(key: string): [seen: boolean, markSeen: () => void] {
  const [seen, setSeen] = useState(() => {
    try {
      return localStorage.getItem(key) === '1'
    } catch {
      return false
    }
  })

  function markSeen() {
    setSeen(true)
    try {
      localStorage.setItem(key, '1')
    } catch {
      // Not remembered: next visit shows the rules again, nothing breaks
    }
  }

  return [seen, markSeen]
}
