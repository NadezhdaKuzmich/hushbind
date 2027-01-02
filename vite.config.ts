/// <reference types="vitest/config" />
import { lingui } from '@lingui/vite-plugin'
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// GitHub Pages serves a project site from /<repo>/, CI passes it in
function resolveBase(): string {
  const base = process.env.BASE_PATH
  return base ? base.replace(/\/?$/, '/') : '/'
}

// GitHub Pages can't send headers, so CSP goes into a meta tag (ADR-6).
// Build only: the dev server injects inline styles for hot reload.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // Trusted Types: the browser refuses strings in HTML/script sinks (innerHTML, script src,
  // service worker URL…) unless they come from our one named policy (src/lib/trustedTypes.ts)
  "require-trusted-types-for 'script'",
  'trusted-types hushbind',
].join('; ')

function contentSecurityPolicy(): Plugin {
  return {
    name: 'hushbind:csp',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
          injectTo: 'head-prepend',
        },
      ]
    },
  }
}

/**
 * Builds src/sw/sw.ts into dist/sw.js (fixed name: the worker's URL must not change) and writes
 * precache.json — every JS/CSS file of this build and theme-init.js — so the app works offline
 * after one visit.
 * Fonts are not precached: offline, the system font is fine.
 */
function serviceWorker(): Plugin {
  return {
    name: 'hushbind:sw',
    apply: 'build',
    buildStart() {
      this.emitFile({ type: 'chunk', id: 'src/sw/sw.ts', fileName: 'sw.js' })
    },
    generateBundle(_options, bundle) {
      const files = [
        ...Object.keys(bundle).filter(
          (name) => name.startsWith('assets/') && /\.(?:js|css)$/.test(name),
        ),
        // From public/: not in the bundle, but index.html loads it before anything else
        'theme-init.js',
      ]
      this.emitFile({ type: 'asset', fileName: 'precache.json', source: JSON.stringify(files) })
    },
  }
}

export default defineConfig({
  base: resolveBase(),
  plugins: [
    // A message without a translation fails the build instead of showing its id in production
    lingui({ macroTransform: true, failOnMissing: true }),
    babel({ presets: [reactCompilerPreset()] }),
    react(),
    contentSecurityPolicy(),
    serviceWorker(),
  ],
  define: {
    // New value every build: a new sw.js byte-for-byte, so browsers install the update
    __BUILD_ID__: JSON.stringify(Date.now().toString(36)),
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    // no data: URIs, so the CSP can stay strict
    assetsInlineLimit: 0,
    // Licenses of every bundled package (MIT, ISC, Apache-2.0 for jsQR, OFL for the fonts):
    // their terms ask for the notice to travel with the code. Linked from the footer.
    license: { fileName: 'licenses.txt' },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // sw.ts runs only in a real browser: covered by e2e/pwa.spec.ts, not by jsdom
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/test/**',
        'src/main.tsx',
        'src/sw/**',
        'src/i18n/locales/**',
      ],
      // Branch % is skewed by React Compiler memo checks, so lines/functions are the gate
      thresholds: { lines: 85, functions: 85 },
    },
  },
})
