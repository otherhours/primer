// Keep generated token data, registry source and example code out of the client bundle.
import { references } from '../lib/token-reference';
import contract from '../../../dist/contract.json';
import react from '../../public/r/registry.json';
import web from '../../public/r/web/registry.json';

function identifiers() {
  const cssNames = new Map(contract.tokens.map(token => [token.name, token.css]));
  const tokens = references.map(({ name, css, utility, deprecated, replacement }) => ({
    name, css: css ?? (deprecated ? cssNames.get(name) : undefined), utility,
    migration: deprecated ? (replacement ?? '') : undefined,
  }));
  const items = [react, web].flatMap(registry => registry.items.map(item => ({
    id: '@' + registry.name + '/' + item.name, title: item.title, component: !!item.meta,
  })));
  return { tokens, items };
}

export type Identifiers = ReturnType<typeof identifiers>;
export function GET() {
  return Response.json(identifiers());
}
