// Runs before first paint so neither the view nor the theme flashes.
{
  // The address follows the post on screen; reloading should bring back the feed it was in.
  if (history.state?.home && performance.getEntriesByType('navigation')[0]?.type !== 'navigate') { history.replaceState(null, '', history.state.home); location.reload(); }
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const root = document.documentElement;
  root.dataset.view = get('view') ?? (innerWidth < 800 ? 'one' : 'list');
  root.dataset.theme = get('theme') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}
