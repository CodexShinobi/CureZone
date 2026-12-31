// Runs before paint so a saved dark theme never flashes light.
try {
  var saved = localStorage.getItem('theme')
  var dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.classList.toggle('dark', dark)
} catch { /* storage blocked */ }
