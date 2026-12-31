# Security policy

Hushbind exists to stop impersonation, so security bugs are the most important bugs here.

## Reporting a vulnerability

Please **don’t open a public issue**. Use GitHub private vulnerability reporting
(_Security → Report a vulnerability_). You’ll get a reply within 7 days.

## What’s in scope today (stage 1)

The web app works on one device: pairing, live codes, caller check. Contacts and their secrets
stay in an encrypted vault on the device; there are no accounts and no server that stores user
data. In scope:

- Pairing protocol: commitment, check number (SAS), invite expiry, message parsing (`HB1.…`)
- Codes: TOTP, directional keys, the caller check (attempt limit, lock, single use)
- The on-device vault (IndexedDB, AES-GCM, non-extractable keys)
- XSS or script injection, bypass of the Content Security Policy or Trusted Types
- Service worker: serving stale or foreign code
- Supply-chain issues in production dependencies

## Known limitations

| Limitation                                                 | Why                                     | Plan                                                       |
| ---------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------------- |
| CSP delivered via `<meta>`, no `frame-ancestors`           | GitHub Pages can’t set response headers | JS frame guard now; a host with headers before passkeys    |
| No HSTS preload control                                    | Same                                    | Same                                                       |
| Demo secrets are public                                    | They only drive the demo                | Real secrets are per pair, created on device (ECDH)        |
| A full copy of the browser profile can open the vault      | The vault key sits in the same storage  | Stage 2: vault key from the passkey PRF (threat model T13) |
| Safari may evict site storage after 7 days without a visit | WebKit storage policy                   | Ask users to add the app to the home screen; recovery key  |

## Threat model

See [docs/threat-model.md](docs/threat-model.md).

## Design principles

- Secrets are created on devices and are never sent to a server.
- Web Crypto keys are **non-extractable**: scripts can use them but can’t read the bytes.
- Passkeys only. No passwords, emails or phone numbers to leak or phish.
- The server will store only ciphertext it can’t decrypt (zero-knowledge).
