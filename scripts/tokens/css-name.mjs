export const cssName = (name, prefix = 'primer') => `--${prefix}-` + String(name)
  .replace(/(?:^|\.)\$root$/, match => match.startsWith('.') ? '' : 'root')
  .replaceAll('.', '-')
  .replace(/[A-Z]/g, c => '-' + c.toLowerCase())
  .replace(/[^a-z0-9_-]/giu, c => `-u${c.codePointAt(0).toString(16)}-`);
