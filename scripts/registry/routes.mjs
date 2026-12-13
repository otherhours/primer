// Use the revision from the tested artifact, never the one returned by the deployment.
export function registryTemplate(base, {path, manifest}, pinned) {
  return base + path + (pinned ? manifest.revision + '/' : '') + '{name}.json';
}

export async function verifyRoutes({path, manifest}, published) {
  const roots = [path, path + manifest.revision + '/'];
  for (const root of roots) {
    await published(root + 'manifest.json');
    await Promise.all(Object.keys(manifest.hashes).map(name => published(root + name)));
  }
}
