const noBreakSpace = /\u00A0/g;
const schemeRegEx = /^[A-Za-z][A-Za-z0-9+.-]*:/;

export function normalizeMarkdownLinkTarget(url: string): string | undefined {
  if (!url) return undefined;

  const rawRoot = url.split(/#(.*)/)[0];
  if (!rawRoot || rawRoot.startsWith('//') || schemeRegEx.test(rawRoot)) return undefined;

  let root = rawRoot;
  try {
    root = decodeURIComponent(rawRoot);
  } catch (e) {
    if (!(e instanceof URIError)) throw e;
  }

  if (root.startsWith('//') || schemeRegEx.test(root)) return undefined;

  root = root.replace(noBreakSpace, ' ').normalize('NFC');

  if (!root.endsWith('.md')) return undefined;
  return root;
}
