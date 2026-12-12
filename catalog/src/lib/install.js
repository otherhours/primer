// Shared by the catalog and the clean-consumer CI job.
export const cliVersion = '4.21.1';

// The examples compose independently installable controls. Installing just
// the primitive should never pull these into a consumer's project.
const exampleHelpers = new Map([
  ['dialog', ['button', 'input']],
  ['dropdown-menu', ['button']],
  ['popover', ['button']],
  ['command-palette', ['button']],
]);

/** @param {string} name @param {string} implementation */
export function installItems(name, implementation, example = false) {
  if (implementation === 'web') return [`@primer-web/${name}`];
  const helpers = example ? exampleHelpers.get(name) ?? [] : [];
  return [name, ...helpers].map(item => `@primer/${item}`);
}

/** @param {string} name @param {string} implementation */
export function installCommand(name, implementation, example = false) {
  return `npx shadcn@${cliVersion} add ${installItems(name, implementation, example).join(' ')}`;
}
