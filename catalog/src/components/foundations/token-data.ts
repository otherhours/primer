import { references } from '../../lib/token-reference';
import type { TokenReferenceItem } from './TokenReferenceView';

const COMPONENT_SLUGS = new Set([
  'button',
  'input',
  'select',
  'dialog',
  'popover',
  'dropdown-menu',
  'command-palette',
  'data-table',
  'badge',
  'workspace',
]);

export function buildTokenReferenceList(base: string): TokenReferenceItem[] {
  return references.map(entry => ({
    name: entry.name,
    category: entry.category,
    type: entry.type,
    group: entry.group as TokenReferenceItem['group'],
    deprecated: entry.deprecated,
    replacement: entry.replacement,
    note: entry.note,
    light: entry.light,
    dark: entry.dark,
    lightRef: entry.lightRef,
    darkRef: entry.darkRef,
    css: entry.css,
    utility: entry.utility,
    json: entry.json,
    aliases: entry.aliases,
    comparisons: entry.comparisons,
    components: entry.components
      .map(comp => {
        const match = comp.href.match(/components\/([^/]+)\/$/);
        if (!match || !COMPONENT_SLUGS.has(match[1])) return null;
        return { label: comp.label, href: `${base}components/${match[1]}/` };
      })
      .filter((item): item is { label: string; href: string } => item !== null),
  }));
}
