// Runs before the first paint: the saved theme, so a dark-theme reader never sees a white flash.
// A plain file, not inline: the CSP allows no inline scripts. The key matches src/lib/theme.
try {
  var saved = localStorage.getItem('hushbind:theme')
  if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved
} catch (error) {
  // Private mode: the device decides
}
