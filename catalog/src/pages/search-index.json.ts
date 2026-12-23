import { ALL_NAV_ITEMS } from '../lib/nav';
import { references } from '../lib/token-reference';
import reactRegistry from '../../public/r/registry.json';
import webRegistry from '../../public/r/web/registry.json';

export interface SearchEntry {
  id: string;
  kind: 'page' | 'token' | 'registry';
  title: string;
  summary: string;
  href: string;
  keywords: string;
}

export function GET() {
  const base = import.meta.env.BASE_URL;
  const entries: SearchEntry[] = [];

  for (const item of ALL_NAV_ITEMS) {
    entries.push({
      id: `page:${item.href}`,
      kind: 'page',
      title: item.label,
      summary: item.summary,
      href: base + item.href,
      keywords: [item.section, item.label, item.summary, ...(item.keywords ?? [])].join(' ').toLowerCase(),
    });
  }

  for (const token of references) {
    if (token.deprecated) continue;
    entries.push({
      id: `token:${token.name}`,
      kind: 'token',
      title: token.name,
      summary: token.css ?? token.note ?? `${token.category} token`,
      href: `${base}foundations/tokens/?token=${encodeURIComponent(token.name)}`,
      keywords: [token.name, token.css ?? '', token.category, token.note ?? '', token.utility ?? ''].join(' ').toLowerCase(),
    });
  }

  for (const [label, registry] of [['React', reactRegistry], ['Web', webRegistry]] as const) {
    for (const item of registry.items) {
      const slug = item.meta ? `components/${item.name}/` : 'registry/';
      const query = label === 'Web' && item.meta ? '?implementation=web' : '';
      entries.push({
        id: `registry:${registry.name}/${item.name}`,
        kind: 'registry',
        title: `@${registry.name}/${item.name}`,
        summary: `${label} · ${item.description}`,
        href: `${base}${slug}${query}`,
        keywords: [registry.name, item.name, item.title, item.description, label].join(' ').toLowerCase(),
      });
    }
  }

  return Response.json(entries);
}
