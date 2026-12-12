import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { sections } from './docs-navigation';

// End a sequence at the category boundary, including external project links.
export const onRequest = defineRouteMiddleware(({ locals }) => {
  const route = locals.starlightRoute;
  const current = sections(route).find(section => section.active);
  for (const direction of ['prev', 'next'] as const) {
    const href = route.pagination[direction]?.href;
    if (href && (!href.startsWith('/') || !current?.links.some(link => link.href === href))) {
      route.pagination[direction] = undefined;
    }
  }
});
