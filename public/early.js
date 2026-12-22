// Runs before first paint so neither the view nor the theme flashes.
{
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const root = document.documentElement;
  root.dataset.view = get('view') ?? (innerWidth < 800 ? 'one' : 'list');
  root.dataset.theme = get('theme') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}
