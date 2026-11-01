export const componentHeaderRules = [
  {
    source: '/channels/(.*)',
    headers: [
      {key: 'Cache-Control', value: 'public, max-age=0, must-revalidate'},
      {key: 'Vercel-CDN-Cache-Control', value: 'no-store'},
    ],
  },
  {
    source: '/releases/(.*)',
    headers: [{key: 'Cache-Control', value: 'public, max-age=31536000, immutable'}],
  },
  {
    source: '/development/(.*)',
    headers: [
      {key: 'Cache-Control', value: 'no-store'},
      {key: 'Vercel-CDN-Cache-Control', value: 'no-store'},
    ],
  },
];

export function buildOutputRoutes() {
  return componentHeaderRules.map(rule => ({
    src: rule.source,
    headers: Object.fromEntries(rule.headers.map(({key, value}) => [key, value])),
    continue: true,
  }));
}
