// Client-side navigation that also works in the single-file preview, where each page is its own
// HTML document: the preview defines window.__oaklenGo to map routes to those files.
export function navigate(href: string) {
  const go = (window as unknown as { __oaklenGo?: (h: string) => boolean }).__oaklenGo;
  if (go?.(href)) return;
  window.location.href = href;
}
