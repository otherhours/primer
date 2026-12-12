import type { StarlightRouteData } from '@astrojs/starlight/route-data';

// Resolve labels, base-aware paths and current page from Starlight's sidebar once
// rather than matching the path prefix (many different sections live in guides/).
export function sections({ sidebar, id }: StarlightRouteData) {
  return sidebar.flatMap(group => {
    if (group.type !== 'group') return [];
    const links = group.entries.flatMap(entry => entry.type === 'link' ? [{
      label: entry.label,
      href: entry.href,
      current: entry.isCurrent || (id.startsWith('components/badge/') && /\/components\/badge\/?$/.test(entry.href)),
    }] : []);
    if (!links.length) return [];
    return [{
      label: group.label,
      href: links[0].href,
      links,
      active: links.some(link => link.current),
    }];
  });
}
