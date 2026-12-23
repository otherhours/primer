// Accept the same names in the documentation, component gallery and registry.
const aliases: Record<string, string[]> = {
  input: ['text input', 'text field', 'textbox'],
  select: ['select box', 'native select'],
  dialog: ['modal', 'modal dialog'],
  'dropdown-menu': ['menu', 'dropdown', 'action menu'],
  'command-palette': ['command menu', 'command bar'],
  'data-table': ['table', 'data grid'],
  workspace: ['application workspace', 'app shell'],
};

export function normalize(value: string) {
  return value.toLowerCase().replace(/[\s_-]+/g, ' ').trim();
}

export function componentTerms(slug: string, title: string) {
  const name = normalize(slug);
  return [name, name.replaceAll(' ', ''), normalize(title), ...(aliases[slug] ?? [])];
}

export function registryQuery(value: string) {
  const namespace = /^@primer(-web)?(?:\/|$)/i.exec(value.trim());
  const implementation = namespace ? (namespace[1] ? 'web' : 'react') : undefined;
  const query = normalize(value.trim().slice(namespace?.[0].length ?? 0));
  return { implementation, query } as const;
}
