function escapeMarkdownLabel(label: string): string {
  return label.replace(/\\/g, '\\\\').replace(/\[/g, '\\[').replace(/\]/g, '\\]');
}

function encodeDailyNotePath(path: string): string {
  return encodeURI(path).replace(/#/g, '%23').replace(/\?/g, '%3F');
}

export function buildDailyNoteMarkdownLink(dateStr: string, folder?: string): string {
  const cleanFolder = folder?.replace(/^\/+|\/+$/g, '');
  const path = cleanFolder ? `${cleanFolder}/${dateStr}.md` : `${dateStr}.md`;

  return `[${escapeMarkdownLabel(dateStr)}](<${encodeDailyNotePath(path)}>)`;
}
